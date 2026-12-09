import { Link } from "react-router-dom";
import { useBillingPortal } from "@/features/plans/hooks/useBillingPortal";
import { renewalNote } from "@/features/plans/utils";
import { PLANS, PlanKey } from "../constants";

interface PlanPanelProps {
    plan: PlanKey;
    /** ISO date the current billing period ends. */
    periodEnd?: string;
    cancelAtPeriodEnd?: boolean;
    /** The last payment was declined; the plan is on hold until the card is updated. */
    pastDue?: boolean;
}

const btn = "inline-flex cursor-pointer items-center whitespace-nowrap rounded-pill border-0 px-[22px] py-[13px] font-body text-body font-medium no-underline transition-colors outline-none focus-visible:shadow-focus disabled:cursor-wait disabled:opacity-70";

export default function PlanPanel({ plan, periodEnd, cancelAtPeriodEnd, pastDue }: PlanPanelProps) {
    const P = PLANS[plan];
    const { open: openBilling, opening } = useBillingPortal("profile");
    const note = pastDue ? "Payment failed. Update your card."
        : plan === "FREE" ? "Saving recipes starts on Basic." : renewalNote(periodEnd, cancelAtPeriodEnd);

    return (
        <aside
            data-plan-panel=""
            className={`flex min-w-0 flex-[1_1_300px] flex-col gap-4 rounded-[4px] border-[1.5px] border-ink p-[clamp(22px,2.6vw,30px)] ${P.panel}`}
        >
            <span className={`text-eyebrow font-medium uppercase tracking-[.14em] ${P.eyebrow}`}>Your plan</span>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="font-display text-[48px] leading-none">{P.label}</span>
                <span className={`whitespace-nowrap text-sm ${P.muted}`}>{P.price}</span>
            </div>
            <ul className="m-0 flex list-none flex-col gap-[9px] p-0">
                {P.features.map((f) => (
                    <li key={f} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2 text-body leading-[1.4]">
                        <span aria-hidden className={P.tick}>✓</span>
                        <span>{f}</span>
                    </li>
                ))}
            </ul>
            {note && <span className={`text-label ${P.muted}`}>{note}</span>}
            <div className="mt-auto flex flex-wrap items-center gap-2.5">
                {plan === "FREE" ? (
                    <Link to="/plans" data-magnet="" className={`${btn} ${P.cta}`}>See plans</Link>
                ) : (
                    <button type="button" data-magnet="" onClick={() => openBilling()} disabled={opening} className={`${btn} ${P.cta}`}>
                        {opening ? "Opening billing…" : pastDue ? "Update payment ↗" : "Manage billing ↗"}
                    </button>
                )}
                {plan === "BASIC" && (
                    <Link to="/plans" className="whitespace-nowrap text-sm text-ink underline hover:text-primary">Go Pro</Link>
                )}
            </div>
        </aside>
    );
}
