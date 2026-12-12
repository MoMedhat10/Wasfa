import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { fetchUser } from "@/features/profile/services";
import { QueryResponse } from "@/features/profile/hooks/useFetchUser";
import { getUserPlan } from "@/features/admin/users/utils";
import { PLANS, PlanKey } from "@/features/profile/constants";
import IngredientDots from "@/features/auth/components/ui/IngredientDots";
import { JwtPayload } from "@/common/types/Jwt";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import CheckoutShell from "../components/checkout/CheckoutShell";
import { pill, TEXT_LINK } from "../components/checkout/buttons";
import Stamp from "../components/Stamp";
import RecipeThumb from "../components/checkout/RecipeThumb";
import { CARD_COPY, planDiff } from "../data/plans";
import { pendingCheckout, PendingCheckout } from "../pendingCheckout";
import { useBillingPortal } from "../hooks/useBillingPortal";
import useCheckoutMotion from "../hooks/useCheckoutMotion";
import { shortDate } from "../utils";

/** How often to ask for the user while Stripe's webhook catches up, and when to stop asking. */
const POLL_MS = 1500;
const GIVE_UP_MS = 20_000;

/** Where each improved allowance can be used straight away. */
const ROW_LINKS: Record<string, { to: string; label: string }> = {
    "Ingredient searches": { to: "/search", label: "Search" },
    "Premium recipes": { to: "/search", label: "Browse" },
    "Saved favourites": { to: "/favorites", label: "Open box" },
};

/** The user's plan once the webhook has recorded the payment, otherwise null. */
function confirmedPlan(user: QueryResponse | undefined, pending: PendingCheckout | null): PlanKey | null {
    if (!user) return null;
    const plan = getUserPlan(user);
    if (pending) return plan === pending.plan ? plan : null;
    return plan === "FREE" ? null : plan;
}

/** Stripe's success_url: confirms the new plan, then shows what it unlocked (or the recipe that led here). */
export default function SuccessPage() {
    const { accessToken } = useAuthStore();
    const userId = accessToken ? jwtDecode<JwtPayload>(accessToken)._id : "";
    const queryClient = useQueryClient();
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const portal = useBillingPortal("profile");

    // Read once: it's cleared below as soon as the plan is confirmed.
    const [pending] = useState(() => pendingCheckout.read());
    const [timedOut, setTimedOut] = useState(false);
    const [attempt, setAttempt] = useState(0);

    // Same query as useFetchUser (so the header and profile update too), polled until the webhook lands.
    const { data: user, isError, refetch } = useQuery<QueryResponse>({
        queryKey: ["user", userId],
        queryFn: () => fetchUser(userId),
        enabled: !!userId,
        refetchOnMount: "always",
        refetchInterval: (q) => (confirmedPlan(q.state.data, pending) || timedOut ? false : POLL_MS),
    });
    const plan = confirmedPlan(user, pending);

    useEffect(() => {
        // A locked preview cached before paying must not be served after it.
        queryClient.invalidateQueries({ queryKey: ["recipe"] });
        const previous = document.title;
        document.title = "Payment received | Wasfa";
        return () => { document.title = previous; };
    }, [queryClient]);

    useEffect(() => {
        if (plan) {
            pendingCheckout.clear();
            return;
        }
        const t = window.setTimeout(() => setTimedOut(true), GIVE_UP_MS);
        return () => window.clearTimeout(t);
    }, [plan, attempt]);

    const stage = !accessToken ? "guest" : plan ? "done" : timedOut || isError ? "late" : "confirming";
    useMagnet(reduced);
    useCheckoutMotion(rootRef, stage, reduced);

    if (stage === "guest") {
        return (
            <CheckoutShell rootRef={rootRef} eyebrow="Payment received" title="Thanks, you’re all set.">
                <p data-in="" className="m-0 text-body text-ink-muted [text-wrap:pretty]">Sign in to start using your new plan.</p>
                <div data-in="" className="flex flex-wrap gap-2.5">
                    <Link to="/login" data-magnet="" className={pill("primary")}>Sign in</Link>
                    <Link to="/" className={pill("outline")}>Home</Link>
                </div>
            </CheckoutShell>
        );
    }

    const target = pending ? PLANS[pending.plan].label : "your plan";

    if (stage === "confirming") {
        return (
            <CheckoutShell rootRef={rootRef} eyebrow="Payment received" title={`Setting up ${target}…`}>
                <p data-in="" role="status" className="m-0 flex items-center gap-3 text-body text-ink-muted">
                    <IngredientDots tone="dark" />
                    This usually takes a few seconds.
                </p>
            </CheckoutShell>
        );
    }

    if (stage === "late") {
        return (
            <CheckoutShell rootRef={rootRef} eyebrow="Payment received" title="Almost there.">
                <p data-in="" className="m-0 text-body text-ink-muted [text-wrap:pretty]">
                    Your payment went through, but {target} hasn’t reached your account yet. It should show up within a minute, and Stripe will email your receipt.
                </p>
                <div data-in="" className="flex flex-wrap gap-2.5">
                    <button
                        type="button"
                        data-magnet=""
                        className={pill("primary")}
                        onClick={() => {
                            setTimedOut(false);
                            setAttempt((n) => n + 1);
                            refetch();
                        }}
                    >
                        Check again
                    </button>
                    <Link to="/profile" className={pill("outline")}>View my plan</Link>
                </div>
            </CheckoutShell>
        );
    }

    const label = PLANS[plan!].label;
    const recipe = pending?.recipe;

    if (recipe) {
        return (
            <CheckoutShell rootRef={rootRef} eyebrow={`${label} · paid ✓`} title={`${recipe.name} is unlocked.`}>
                <div className="flex flex-wrap-reverse items-center gap-[clamp(20px,3vw,28px)]">
                    <div className="flex min-w-[220px] flex-1 flex-col gap-[18px]">
                        <p data-in="" className="m-0 text-body text-ink-muted [text-wrap:pretty]">
                            You were looking at this before checkout. Pick up where you left off.
                        </p>
                        <div data-in="" className="flex flex-wrap gap-2.5">
                            <Link to={`/recipe/${recipe.id}`} data-magnet="" className={pill("primary")}>Cook {recipe.name} →</Link>
                            <Link to="/profile" className={pill("outline")}>View my plan</Link>
                        </div>
                    </div>
                    <RecipeThumb name={recipe.name} image={recipe.image} />
                </div>
            </CheckoutShell>
        );
    }

    const from = pending?.fromPlan ?? "FREE";
    const rows = planDiff(from, plan!);
    const nextCharge = shortDate(user?.subscription?.currentPeriodEnd);

    return (
        <CheckoutShell
            rootRef={rootRef}
            eyebrow="Payment received"
            title={`You’re on ${label} now.`}
            stamp={<Stamp word={label.toUpperCase()} sub="member" label={`${label} member`} color={PLANS[plan!].stamp} />}
        >
            {rows.length > 0 && (
                <table className="w-full border-collapse border-t-[1.5px] border-ink text-sm">
                    <caption className="sr-only">What changed from {PLANS[from].label} to {label}</caption>
                    <tbody>
                        {rows.map((r) => {
                            const link = ROW_LINKS[r.label];
                            return (
                                <tr key={r.label} data-row="" className="border-b border-dashed border-line-strong">
                                    <th scope="row" className="py-2.5 pr-3 text-left font-normal">{r.label}</th>
                                    <td className="whitespace-nowrap px-2 py-2.5 text-right text-ink-subtle line-through">
                                        <span className="sr-only">was </span>{r.from}
                                    </td>
                                    <td className="whitespace-nowrap py-2.5 pl-2 text-right">
                                        <span className="inline-flex items-center gap-2.5">
                                            <b className="font-medium">{r.to}</b>
                                            {link && (
                                                <Link
                                                    to={link.to}
                                                    className="rounded-pill border-[1.5px] border-ink px-2.5 py-0.5 text-label text-ink no-underline transition-colors hover:bg-ink hover:text-canvas outline-none focus-visible:shadow-focus"
                                                >
                                                    {link.label} →
                                                </Link>
                                            )}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
            <div data-in="" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="flex flex-wrap gap-2.5">
                    <Link to="/search" data-magnet="" className={pill("primary")}>Start searching</Link>
                    <Link to="/profile" className={pill("outline")}>View my plan</Link>
                </div>
                <p className="m-0 text-label text-ink-muted">
                    {CARD_COPY[plan!].price} {CARD_COPY[plan!].unit}
                    {nextCharge && <> · next charge {nextCharge}</>}
                    {" · "}
                    <button type="button" className={TEXT_LINK} onClick={() => portal.open()} disabled={portal.opening}>
                        {portal.opening ? "Opening billing…" : "Manage billing ↗"}
                    </button>
                </p>
            </div>
        </CheckoutShell>
    );
}
