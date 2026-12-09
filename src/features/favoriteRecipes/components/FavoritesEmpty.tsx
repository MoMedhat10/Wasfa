import { Link } from "react-router-dom";
import { PLANS, PlanKey } from "@/features/profile/constants";

const GHOST_TILT = [-2, 0, 2];

/** An empty box: three blank cards and a nudge to go and find recipes. */
export default function FavoritesEmpty({ plan }: { plan: Exclude<PlanKey, "FREE"> }) {
    const { label, capacity } = PLANS[plan];
    return (
        <section
            aria-labelledby="fav-empty-title"
            className="flex flex-col items-center gap-[22px] rounded-[4px] border-[1.5px] border-ink bg-paper px-[clamp(18px,4vw,48px)] py-[clamp(28px,5vw,64px)] text-center shadow-[6px_6px_0_var(--color-ink)]"
        >
            <div aria-hidden className="flex justify-center gap-[clamp(10px,2vw,20px)]">
                {GHOST_TILT.map((t) => (
                    <span
                        key={t}
                        data-ghost=""
                        className="aspect-[4/5] w-[clamp(64px,9vw,110px)] rounded-[4px] border-[1.5px] border-dashed border-[#c9b9a6]"
                        style={{ transform: `rotate(${t}deg)` }}
                    />
                ))}
            </div>
            <h2 id="fav-empty-title" className="m-0 font-display text-[clamp(30px,3.4vw,42px)] font-normal leading-[1.05]">
                Nothing saved yet.
            </h2>
            <p className="m-0 max-w-[30em] text-base text-ink-muted [text-wrap:pretty]">
                Tap ♥ on any recipe and it lands here. You have {capacity} slots on {label}.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
                <Link
                    to="/search"
                    data-magnet=""
                    className="rounded-pill bg-ink px-[22px] py-[13px] text-[15px] font-medium text-canvas no-underline outline-none transition-colors hover:bg-ink-dark focus-visible:shadow-focus"
                >
                    Find recipes
                </Link>
                <Link
                    to="/"
                    className="rounded-pill border-[1.5px] border-ink px-5 py-3 text-[15px] text-ink no-underline outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus"
                >
                    Popular this week
                </Link>
            </div>
        </section>
    );
}
