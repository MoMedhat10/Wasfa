import { Link } from "react-router-dom";
import { TINTS } from "@/features/home/constants";
import { PLANS, RULED_SMALL } from "../constants";

/** Divider tabs peeking over the drawer; varied heights so they don't look machine-cut. */
const TABS = [
    { label: "Breakfast", pt: 4 },
    { label: "Mains", pt: 7 },
    { label: "Soups", pt: 5 },
    { label: "Sweets", pt: 8 },
];

/** Ghost index cards lying in the drawer (large screens only). */
const GHOSTS = [
    { pos: "left-[5%] bottom-[16%]", tilt: -8 },
    { pos: "left-[10%] bottom-[8%]", tilt: -2 },
    { pos: "right-[6%] bottom-[12%]", tilt: 6 },
];

/**
 * The empty recipe box, drawn as one full-width index-card drawer: a dashed
 * tray with divider tabs on its top edge and a few blank cards inside.
 */
export default function EmptyBox({ canSave }: { canSave: boolean }) {
    return (
        <div className="relative mt-[30px] flex min-h-[clamp(260px,26vw,320px)] flex-col items-center justify-center gap-3.5 rounded-[6px] border-[1.5px] border-dashed border-line-strong bg-paper/55 p-6 text-center shadow-[inset_0_-10px_0_rgba(50,42,37,.04)]">
            <div aria-hidden className="absolute bottom-full left-[clamp(16px,3vw,32px)] flex items-end gap-1.5">
                {TABS.map((t, i) => (
                    <span
                        key={t.label}
                        data-tab=""
                        className={`rounded-t-[6px] border-[1.5px] border-b-0 border-ink/25 px-3 pb-1.5 text-[11px] font-medium uppercase tracking-[.14em] text-ink-muted ${i > 1 ? "max-sm:hidden" : ""}`}
                        style={{ backgroundColor: TINTS[i], paddingTop: t.pt }}
                    >
                        {t.label}
                    </span>
                ))}
            </div>

            {GHOSTS.map((g) => (
                <span
                    key={g.pos}
                    aria-hidden
                    data-ghost=""
                    className={`absolute ${g.pos} aspect-[5/3] w-[clamp(120px,15vw,190px)] rounded-[3px] border border-dashed border-ink/15 bg-paper/80 max-lg:hidden`}
                    style={{ backgroundImage: RULED_SMALL, transform: `rotate(${g.tilt}deg)` }}
                />
            ))}

            <span className="relative max-w-[16em] text-balance font-display text-[clamp(26px,3vw,34px)] leading-[1.1]">
                {canSave ? "Your box is empty" : "Saving recipes starts on Basic"}
            </span>
            <span className="relative max-w-[28em] text-pretty text-body text-ink-muted">
                {canSave
                    ? "Tap ♡ Save on any recipe card and it lands here."
                    : `Keep up to ${PLANS.BASIC.capacity} favourites on Basic, or ${PLANS.PRO.capacity} on Pro.`}
            </span>
            {canSave ? (
                <Link to="/search" className="relative text-sm text-ink underline hover:text-primary">Find a recipe</Link>
            ) : (
                <Link
                    to="/plans"
                    data-magnet=""
                    className="relative rounded-pill bg-primary px-[22px] py-[13px] text-body font-medium text-white no-underline transition-colors outline-none hover:bg-primary-hover focus-visible:shadow-focus"
                >
                    See plans →
                </Link>
            )}
        </div>
    );
}
