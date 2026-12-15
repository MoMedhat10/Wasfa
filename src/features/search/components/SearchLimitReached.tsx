import { Link } from "react-router-dom";
import { upgradePath } from "@/features/plans/upgradePath";
import { SEARCHES_PER_DAY } from "@/features/plans/data/plans";
import { SearchQuota } from "../types";
import { resetTime } from "../utils/quota";

const PRIMARY =
    "cursor-pointer rounded-pill border-[1.5px] border-ink bg-ink px-[22px] py-3 font-body text-[15px] text-canvas no-underline outline-none transition-colors hover:bg-primary hover:border-primary focus-visible:shadow-focus";

/** What to say, and where to send the cook, once today's searches are used up. */
function offer(quota: SearchQuota): { body: string; cta?: { to: string; label: string } } {
    const reset = `Your searches come back at ${resetTime(quota)}.`;
    switch (quota.plan) {
        case "GUEST":
            return {
                body: `Sign in for ${SEARCHES_PER_DAY.FREE} searches a day, free. ${reset}`,
                cta: { to: "/login", label: "Sign in" },
            };
        case "FREE":
            return {
                body: `Basic gives you ${SEARCHES_PER_DAY.BASIC} a day, Pro ${SEARCHES_PER_DAY.PRO}. ${reset}`,
                cta: { to: upgradePath("searches"), label: "See plans" },
            };
        case "BASIC":
            return {
                body: `Pro gives you ${SEARCHES_PER_DAY.PRO} a day. ${reset}`,
                cta: { to: upgradePath("searches"), label: "Go Pro" },
            };
        default:
            return { body: reset };
    }
}

/** Today's searches are used up; the list (in the URL) is untouched, and earlier searches still open. */
export default function SearchLimitReached({ quota }: { quota: SearchQuota }) {
    const { body, cta } = offer(quota);
    return (
        <section
            role="alert"
            className="flex flex-col items-center gap-3.5 rounded-[4px] border-[1.5px] border-dashed border-[#c9b9a6] px-[clamp(18px,4vw,48px)] py-[clamp(28px,5vw,56px)] text-center"
        >
            <h2 className="m-0 font-display text-[clamp(28px,3vw,38px)] font-normal leading-[1.05]">
                That’s your {quota.limit} searches for today.
            </h2>
            <p className="m-0 max-w-[30em] text-base text-ink-muted">{body}</p>
            {cta && <Link to={cta.to} data-magnet="" className={PRIMARY}>{cta.label}</Link>}
        </section>
    );
}
