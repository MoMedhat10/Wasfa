import { PLANS, PlanKey } from "@/features/profile/constants";
import { ALLOWANCE } from "../data/plans";

/** Who is looking: signed out, signed in but still loading, or on a plan. */
export type Viewer = "out" | "loading" | PlanKey;

interface PlansHeroProps {
    viewer: Viewer;
    /** "Renews Jan 12, 2027" / "Ends …" for paid plans. */
    renewal: string | null;
    /** The last payment failed; the subscription is on hold until the card is updated. */
    pastDue?: boolean;
}

function subtitle(viewer: Viewer, pastDue?: boolean) {
    if (pastDue && viewer !== "out" && viewer !== "loading") {
        return `Your last payment didn’t go through, so your ${PLANS[viewer].label} features are paused. Update your card to pick up where you left off.`;
    }
    if (viewer === "out") return "Start free with 10 searches a month. Upgrade when you’re cooking more, and switch back whenever you like.";
    if (viewer === "loading") return "Every plan, side by side. Upgrade when you’re cooking more, and switch back whenever you like.";
    if (viewer === "PRO") return "You have everything. Here’s what each plan includes, in case you ever want to switch.";
    return `You’re on ${PLANS[viewer].label}. Here’s exactly what changes if you move up.`;
}

export default function PlansHero({ viewer, renewal, pastDue }: PlansHeroProps) {
    const plan = viewer === "out" || viewer === "loading" ? null : viewer;

    return (
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div data-hero="" className="flex max-w-[640px] flex-col gap-3.5">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Plans</span>
                <h1 id="plans-title" className="m-0 font-display text-[clamp(52px,7vw,104px)] font-normal leading-[.95] tracking-[-.025em]">Pick your kitchen.</h1>
                <p className="m-0 max-w-[30em] text-[clamp(16px,1.4vw,19px)] leading-normal text-ink-muted [text-wrap:pretty]">{subtitle(viewer, pastDue)}</p>
            </div>

            {plan && (
                <div data-usage="" className="flex min-w-[240px] flex-[0_1_340px] flex-col gap-2.5 rounded-[4px] border-[1.5px] border-ink bg-paper px-[18px] py-4">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-ink-muted">This month</span>
                        {/* Searches aren't counted on the server yet; the card shows the allowance until they are. */}
                        <span className="whitespace-nowrap rounded-pill bg-mustard px-2.5 py-[3px] text-[11px] font-medium uppercase tracking-[.1em] text-ink">Coming soon</span>
                    </div>
                    <span className="font-display text-[28px] leading-none">{ALLOWANCE[plan]}</span>
                    {plan !== "PRO" && (
                        <div aria-hidden className="h-2 overflow-hidden rounded-[4px] bg-[#ece2d4]">
                            <div
                                data-usage-bar=""
                                className="h-full w-full rounded-[4px]"
                                style={{ backgroundImage: "repeating-linear-gradient(-45deg, transparent 0 6px, rgba(50,42,37,.08) 6px 12px)" }}
                            />
                        </div>
                    )}
                    {pastDue ? (
                        <span className="text-label font-medium text-danger">Payment failed. Update your card in billing.</span>
                    ) : (
                        <span className="text-label text-ink-muted">
                            Live search tracking is on its way.{renewal ? ` ${renewal}.` : ""}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
