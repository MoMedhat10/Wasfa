import { Pair } from "../utils/group";

/** "One more thing unlocks": ingredients that would complete the most one-short recipes. */
export default function PairChips({ pairs, onAdd }: { pairs: Pair[]; onAdd: (name: string) => void }) {
    return (
        <div className="flex flex-col gap-2.5 pl-1">
            <span className="text-xs font-medium uppercase tracking-[.14em] text-primary">One more thing unlocks</span>
            <div className="flex flex-wrap gap-2">
                {pairs.map(p => (
                    <button
                        key={p.label}
                        type="button"
                        onClick={() => onAdd(p.label)}
                        className="flex cursor-pointer items-baseline gap-2 whitespace-nowrap rounded-pill border-[1.5px] border-dashed border-[#a3968a] bg-transparent px-3.5 py-2 font-body text-[15px] text-ink outline-none transition-colors hover:border-solid hover:border-ink hover:bg-paper focus-visible:shadow-focus"
                    >
                        + {p.label}
                        <span className="text-xs text-ink-muted">{p.hint}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
