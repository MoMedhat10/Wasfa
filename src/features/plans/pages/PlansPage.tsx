import { useEffect, useRef, useState } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import { PLANS, PlanKey } from "@/features/profile/constants";
import { ORDER } from "../data/plans";
import { PlanTitle, useSubscribe } from "../hooks/useSubscribe";
import { useBillingPortal } from "../hooks/useBillingPortal";
import usePlansMotion from "../hooks/usePlansMotion";
import { planFromPrice, renewalNote, shortDate } from "../utils";
import PlansHero, { Viewer } from "../components/PlansHero";
import PlanCard, { CardAction } from "../components/PlanCard";
import CompareTable from "../components/CompareTable";
import FaqNotes from "../components/FaqNotes";
import SwitchDialog from "../components/SwitchDialog";
import PlansToast, { ToastMessage } from "../components/PlansToast";

const TOAST_MS = 4200;

export default function PlansPage() {
    useDocumentMeta({ title: "Plans", description: "Free, Basic or Pro: daily ingredient searches, members’ recipes and your own recipe box.", path: "/plans" });
    const reduced = useReducedMotion();
    useMagnet(reduced);
    const rootRef = useRef<HTMLElement>(null);
    const { subscribe, loading, plan, user, isLoggedIn, userLoading, hasLiveSubscription } = useSubscribe();
    const portal = useBillingPortal("plans");
    const [dialog, setDialog] = useState<PlanKey | null>(null);
    const [toast, setToast] = useState<ToastMessage | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout>>();

    const sub = user?.subscription;
    const pastDue = sub?.status === "past_due";
    // getUserPlan counts a past-due subscription as FREE (its features are paused), but this page
    // shows the plan they're actually paying for, so they can see what to fix.
    const heldPlan = pastDue ? planFromPrice(sub?.stripePriceId) : null;
    const viewer: Viewer = !isLoggedIn ? "out" : userLoading ? "loading" : heldPlan ?? plan;
    const current = viewer === "out" || viewer === "loading" ? null : viewer;
    const renewal = current && current !== "FREE" ? renewalNote(sub?.currentPeriodEnd, sub?.cancelAtPeriodEnd) : null;
    // Cancelled in the portal: still on the plan until the period ends, then Free.
    const ending = !!current && current !== "FREE" && !!sub?.cancelAtPeriodEnd;

    usePlansMotion(rootRef, viewer !== "loading", reduced);

    useEffect(() => () => clearTimeout(toastTimer.current), []);

    const say = (text: string, action?: ToastMessage["action"]) => {
        clearTimeout(toastTimer.current);
        setToast({ text, action });
        toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
    };

    const openBilling = (text: string, target: PlanKey) => {
        say(text);
        portal.open(target);
    };

    const actionFor = (p: PlanKey): CardAction => {
        const label = PLANS[p].label;
        if (viewer === "out") {
            return p === "FREE"
                ? { label: "Start free", kind: "outline", note: "No card needed", to: "/register" }
                : { label: `Choose ${label}`, kind: "primary", note: "Cancel anytime", onClick: () => say("Create a free account first. It takes 30 seconds.", { label: "Sign up", to: "/register" }) };
        }
        if (viewer === "loading") {
            return { label: p === "FREE" ? "Start free" : `Choose ${label}`, kind: p === "FREE" ? "outline" : "primary", note: null, disabled: true };
        }
        const ci = ORDER.indexOf(viewer);
        const ni = ORDER.indexOf(p);
        const currentLabel = PLANS[viewer].label;
        // Billing buttons go through subscribe() so `loading` marks (and disables) only the one clicked;
        // with a live subscription it opens the portal, on the confirm screen when a switch is possible.
        const busy = loading === label;
        const viaBilling = (normal: string) => ({
            label: busy ? "Opening billing…" : normal,
            busy,
            disabled: loading !== null || portal.opening,
            onClick: () => {
                say("Opening your billing portal…");
                subscribe(label as PlanTitle);
            },
        });

        if (ending) {
            // A cancelled plan can't be switched or cancelled again; renewing happens in the portal.
            if (ni === ci) {
                return { ...viaBilling(`Keep ${currentLabel} ↗`), kind: "outline", note: renewal };
            }
            if (p === "FREE") {
                const date = shortDate(sub?.currentPeriodEnd);
                return { label: date ? `Starts ${date}` : "Starts soon", kind: "muted", note: `When ${currentLabel} ends`, disabled: true };
            }
            return { ...viaBilling(`${ni > ci ? "Upgrade" : "Switch"} to ${label}`), kind: ni > ci ? "primary" : "outline", note: "Renew first in billing" };
        }

        if (pastDue && heldPlan) {
            // The card on file was declined: fixing it comes before any change of plan.
            if (ni === ci) return { ...viaBilling("Update payment ↗"), kind: "primary", note: "Payment failed" };
            return { label: "Update payment first", kind: "muted", note: null, disabled: true };
        }

        if (ni === ci) {
            return p === "FREE"
                ? { label: "Your current plan", kind: "muted", note: "Upgrade whenever you like", disabled: true }
                : { ...viaBilling("Manage billing ↗"), kind: "outline", note: renewal };
        }
        if (ni > ci) {
            const viaPortal = hasLiveSubscription;
            return {
                label: busy ? (viaPortal ? "Opening billing…" : "Opening checkout…") : `Upgrade to ${label}`,
                kind: "primary",
                note: pastDue ? "Fix billing first"
                    : viewer === "BASIC" && p === "PRO" ? "+$10 / month · prorated"
                        : "Billed monthly · cancel anytime",
                busy,
                disabled: loading !== null || portal.opening,
                onClick: () => {
                    say(viaPortal ? "Opening your billing portal…" : `Taking you to secure checkout for ${label}…`);
                    subscribe(label as PlanTitle);
                },
            };
        }
        return { label: `Switch to ${label}`, kind: "outline", note: null, onClick: () => setDialog(p), disabled: loading !== null || portal.opening };
    };

    return (
        <main
            ref={rootRef}
            aria-labelledby="plans-title"
            className="mx-auto flex max-w-[1240px] flex-col gap-[clamp(64px,8vw,112px)] px-[clamp(16px,4vw,56px)] pb-[clamp(56px,7vw,96px)] pt-[clamp(28px,4vw,56px)] text-ink"
        >
            <section className="flex flex-col gap-[clamp(36px,4.6vw,60px)]">
                <PlansHero viewer={viewer} renewal={renewal} pastDue={pastDue} />
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))] items-end gap-[clamp(28px,3.4vw,44px)] pt-3">
                    {ORDER.map((p) => (
                        <PlanCard key={p} plan={p} action={actionFor(p)} current={current === p} reduced={reduced} />
                    ))}
                </div>
            </section>

            <CompareTable current={current} />

            <FaqNotes reduced={reduced} />

            {dialog && current && (
                <SwitchDialog
                    from={current}
                    to={dialog}
                    periodEnd={shortDate(sub?.currentPeriodEnd)}
                    reduced={reduced}
                    onClose={() => setDialog(null)}
                    onConfirm={() => {
                        setDialog(null);
                        openBilling("Opening your billing portal to confirm…", dialog);
                    }}
                />
            )}

            <PlansToast toast={toast} />
        </main>
    );
}
