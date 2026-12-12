import { SortKey } from "../types";
import { SORTS } from "../utils/group";

interface ResultsHeadProps {
    headline: string;
    sub: string;
    sort: SortKey;
    onSort: ((sort: SortKey) => void) | null;
}

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23322a25' stroke-width='1.5'/%3E%3C/svg%3E")`;

/** The results heading; its sentence changes with what the list can make. */
export default function ResultsHead({ headline, sub, sort, onSort }: ResultsHeadProps) {
    return (
        <div data-res-head="" className="flex flex-wrap items-end justify-between gap-x-7 gap-y-[18px]">
            <div className="flex min-w-0 max-w-[640px] flex-col gap-3">
                <span className="text-xs font-medium uppercase tracking-[.14em] text-primary">Search by ingredient</span>
                <h1 aria-live="polite" className="m-0 text-balance font-display text-[clamp(38px,5vw,68px)] font-normal leading-[.98] tracking-[-.02em]">
                    {headline}
                </h1>
                <p className="m-0 text-pretty text-base text-ink-muted">{sub}</p>
            </div>
            {onSort && (
                <label className="flex flex-none items-center gap-2 text-sm text-ink-muted">
                    Sort
                    <select
                        value={sort}
                        onChange={(e) => onSort(e.target.value as SortKey)}
                        className="cursor-pointer appearance-none rounded-pill border-[1.5px] border-ink bg-paper py-2 pl-3.5 pr-[34px] font-body text-sm text-ink outline-none focus-visible:shadow-focus"
                        style={{ backgroundImage: CHEVRON, backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center" }}
                    >
                        {SORTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select>
                </label>
            )}
        </div>
    );
}
