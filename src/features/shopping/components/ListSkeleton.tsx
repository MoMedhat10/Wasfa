import { BOARD_GRID } from "../constants";
import { PinnedNote } from "./RecipeNote";

const LINES = [[70, 55, 80], [60, 75], [85, 50, 65, 40]];

/** Three blank notes on the board while the list loads. */
export default function ListSkeleton() {
    return (
        <div role="status" aria-label="Fetching your list" className={BOARD_GRID}>
            {LINES.map((widths, i) => (
                <PinnedNote key={i} seed={i} reduced>
                    <span className="mb-1 h-6 w-1/2 animate-pulse rounded-[3px] bg-ink/10 motion-reduce:animate-none" />
                    {widths.map((w, j) => (
                        <span key={j} className="flex items-center gap-2.5 py-1.5">
                            <span className="size-[18px] flex-none rounded-[4px] border-[1.5px] border-ink/20" />
                            <span className="h-3.5 animate-pulse rounded-[3px] bg-ink/10 motion-reduce:animate-none" style={{ width: `${w}%` }} />
                        </span>
                    ))}
                </PinnedNote>
            ))}
        </div>
    );
}
