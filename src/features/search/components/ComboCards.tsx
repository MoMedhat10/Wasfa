import { IngredientCombo } from "../types";

const TILT = [-1.2, 0.9, -0.5, 1.2];

/** Starter combinations for an empty list, or when nothing matches. */
export default function ComboCards({ combos, onPick }: { combos: IngredientCombo[]; onPick: (items: string[]) => void }) {
    return (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-[clamp(18px,2.4vw,26px)]">
            {combos.map((c, i) => (
                <button
                    key={c.items.join("+")}
                    type="button"
                    data-card=""
                    onClick={() => onPick(c.items)}
                    className="flex cursor-pointer flex-col items-start gap-2.5 rounded-[4px] border-[1.5px] border-ink bg-paper px-[18px] pb-4 pt-[18px] text-left font-body text-ink shadow-[5px_5px_0_var(--color-ink)] outline-offset-4 outline-primary transition-colors hover:bg-[#f8eedc] focus-visible:outline-2"
                    style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}
                >
                    <span className="text-xs font-medium uppercase tracking-[.14em] text-primary">Try</span>
                    <span className="font-display text-[26px] leading-[1.05]">{c.items.join(" + ")}</span>
                    <span className="text-sm text-ink-muted">
                        {c.count} recipe{c.count === 1 ? " uses" : "s use"} both
                    </span>
                </button>
            ))}
        </div>
    );
}
