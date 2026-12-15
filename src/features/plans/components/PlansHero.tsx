import { PLANS, PlanKey } from "@/features/profile/constants";
import useSearchQuota from "@/features/search/hooks/useSearchQuota";
import { resetTime } from "@/features/search/utils/quota";
import { SEARCHES_PER_DAY } from "../data/plans";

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
    if (viewer === "out") return `Start free with ${SEARCHES_PER_DAY.FREE} searches a day. Upgrade when you’re cooking more, and switch back whenever you like.`;
    if (viewer === "loading") return "Every plan, side by side. Upgrade when you’re cooking more, and switch back whenever you like.";
    if (viewer === "PRO") return "You have everything. Here’s what each plan includes, in case you ever want to switch.";
    return `You’re on ${PLANS[viewer].label}. Here’s exactly what changes if you move up.`;
}

export default function PlansHero({ viewer, renewal, pastDue }: PlansHeroProps) {
    const plan = viewer === "out" || viewer === "loading" ? null : viewer;
    const { data: quota } = useSearchQuota();
    // The server's count, once it's in; the plan's allowance until then.
    const limit = quota?.limit ?? (plan ? SEARCHES_PER_DAY[plan] : 0);
    const used = quota?.used ?? 0;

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
                        <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-ink-muted">Today</span>
                        {quota && <span className="whitespace-nowrap text-label text-ink-muted">Resets at {resetTime(quota)}</span>}
                    </div>
                    {quota?.limit === null ? (
                        <span className="font-display text-[28px] leading-none">Unlimited searches</span>
                    ) : (
                        <>
                            <span className="font-display text-[28px] leading-none">
                                {used} of {limit} searches
                            </span>
                            <div
                                role="progressbar"
                                aria-label="Searches used today"
                                aria-valuemin={0}
                                aria-valuemax={limit}
                                aria-valuenow={used}
                                className="h-2 overflow-hidden rounded-[4px] bg-[#ece2d4]"
                            >
                                <div
                                    data-usage-bar=""
                                    className={`h-full rounded-[4px] transition-[width] duration-500 ${used >= limit ? "bg-primary" : "bg-sage"}`}
                                    style={{ width: `${limit ? Math.min(100, (used / limit) * 100) : 0}%` }}
                                />
                            </div>
                        </>
                    )}
                    {pastDue ? (
                        <span className="text-label font-medium text-danger">Payment failed. Update your card in billing.</span>
                    ) : (
                        <span className="text-label text-ink-muted">
                            {quota?.limit === null ? "Admins aren’t limited." : "Searching a list again the same day is free."}
                            {renewal ? ` ${renewal}.` : ""}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
