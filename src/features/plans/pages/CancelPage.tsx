import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PLANS } from "@/features/profile/constants";
import IngredientDots from "@/features/auth/components/ui/IngredientDots";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import CheckoutShell from "../components/checkout/CheckoutShell";
import { pill, TEXT_LINK } from "../components/checkout/buttons";
import { CARD_COPY } from "../data/plans";
import { pendingCheckout } from "../pendingCheckout";
import { PlanTitle, useSubscribe } from "../hooks/useSubscribe";
import useCheckoutMotion from "../hooks/useCheckoutMotion";

/** Stripe's cancel_url: nothing went wrong, so a calm ticket that names the plan and offers the same checkout again. */
export default function CancelPage() {
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const { subscribe, loading, plan, isLoggedIn, userLoading } = useSubscribe();
    // Kept (not cleared) so "Try again" can carry the same recipe back through checkout.
    const [pending] = useState(() => pendingCheckout.read());

    useMagnet(reduced);
    useCheckoutMotion(rootRef, "cancel", reduced);

    useEffect(() => {
        const previous = document.title;
        document.title = "Checkout cancelled | Wasfa";
        return () => { document.title = previous; };
    }, []);

    const tried = pending && pending.plan !== "FREE" ? pending.plan : null;
    const label = tried ? (PLANS[tried].label as PlanTitle) : null;
    const busy = loading !== null;

    return (
        <CheckoutShell
            rootRef={rootRef}
            torn
            tilt={0.8}
            dropTilt={6}
            eyebrow={tried ? `${label} · ${CARD_COPY[tried].price} ${CARD_COPY[tried].unit}` : "Checkout"}
            aside="Not charged"
            title="Checkout cancelled."
        >
            <p data-in="" className="m-0 text-body text-ink-muted [text-wrap:pretty]">
                No charge was made.
                {isLoggedIn && !userLoading && <> You’re still on {PLANS[plan].label}.</>}
                {pending?.recipe && <> {pending.recipe.name} will be here whenever you’re ready.</>}
            </p>
            <div data-in="" className="flex flex-wrap items-center gap-2.5">
                {label ? (
                    <button
                        type="button"
                        data-magnet={busy ? undefined : ""}
                        aria-busy={busy || undefined}
                        disabled={busy}
                        onClick={() => subscribe(label, { recipe: pending?.recipe })}
                        className={pill("dark", busy)}
                    >
                        {busy ? <><IngredientDots /> Opening checkout…</> : `Try ${label} again`}
                    </button>
                ) : (
                    <Link to="/plans" data-magnet="" className={pill("dark")}>See plans</Link>
                )}
                {label && <Link to="/plans" className={pill("outline")}>Back to plans</Link>}
                <Link to="/" className={`${TEXT_LINK} ml-1`}>Home</Link>
            </div>
        </CheckoutShell>
    );
}
