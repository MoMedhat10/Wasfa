import { MatchRecipe } from "../types";
import MatchCard from "./MatchCard";

export const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,210px),1fr))] gap-[clamp(22px,2.6vw,30px)]";

interface ResultGroupProps {
    title: string;
    note: string;
    recipes: MatchRecipe[];
    reduced: boolean;
    /** Only "Worth a shop" folds away, and only when there's something closer above it. */
    collapse?: { open: boolean; onToggle: () => void };
    id?: string;
}

/** One shelf of results: "Cook now", "One thing short" or "Worth a shop". */
export default function ResultGroup({ title, note, recipes, reduced, collapse, id }: ResultGroupProps) {
    const open = collapse ? collapse.open : true;
    return (
        <section id={id} data-group="" className="flex flex-col gap-[22px]">
            <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5 border-b-[1.5px] border-ink pb-2.5">
                <h2 className="m-0 font-display text-[clamp(24px,2.4vw,30px)] font-normal leading-[1.1]">{title}</h2>
                <span className="font-display text-xl text-primary">{recipes.length}</span>
                <span className="whitespace-nowrap text-sm text-ink-muted">{note}</span>
                {collapse && (
                    <button
                        type="button"
                        aria-expanded={collapse.open}
                        onClick={collapse.onToggle}
                        className="ml-auto cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-3.5 py-[7px] font-body text-sm text-ink outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus"
                    >
                        {collapse.open ? "Hide" : `Show ${recipes.length}`}
                    </button>
                )}
            </div>
            {open && (
                <div className={GRID}>
                    {recipes.map(r => <MatchCard key={r.id} recipe={r} reduced={reduced} />)}
                </div>
            )}
        </section>
    );
}
