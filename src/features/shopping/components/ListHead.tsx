import { ReactNode } from "react";

/** Past this many items, the slot meter becomes a plain bar so it doesn't wrap into a wall. */
const MAX_SLOTS = 36;

interface ListHeadProps {
    /** Leave out while the list loads. */
    meter?: { total: number; got: number };
    /** Share and clear buttons, under the meter. */
    actions?: ReactNode;
}

/** Page heading; once the list has loaded, how much of it is in the basket and what to do with it. */
export default function ListHead({ meter, actions }: ListHeadProps) {
    return (
        <section data-list-head="" aria-labelledby="list-title" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="flex min-w-0 flex-col gap-2.5">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Shopping list</span>
                <h1 id="list-title" className="m-0 font-display text-[clamp(44px,6vw,84px)] font-normal leading-[.95] tracking-[-.02em]">
                    To buy.
                </h1>
                <p className="m-0 max-w-[30em] text-body text-ink-muted">
                    Add what a recipe is missing from its page or your search, then tick things off at the shop.
                </p>
            </div>
            {meter && meter.total > 0 && (
                <div className="flex max-w-full flex-none flex-col items-start gap-3 sm:items-end">
                    <BasketMeter {...meter} />
                    {actions}
                </div>
            )}
        </section>
    );
}

function BasketMeter({ total, got }: { total: number; got: number }) {
    const all = got === total;
    return (
        <div className="flex max-w-full flex-col items-start gap-2 sm:items-end">
            <span className="whitespace-nowrap text-[15px] text-ink-muted" role="status">
                {all ? (
                    <><span className="font-display text-[28px] text-sage">All</span> in the basket ✓</>
                ) : (
                    <><span className="font-display text-[28px] text-ink">{got}</span> of {total} in the basket</>
                )}
            </span>
            {total <= MAX_SLOTS ? (
                <div aria-hidden className="flex max-w-[300px] flex-wrap gap-1 sm:justify-end">
                    {Array.from({ length: total }, (_, i) => (
                        <span
                            key={i}
                            className={`h-[22px] w-3.5 rounded-[2px] border-[1.5px] transition-colors ${i < got ? "border-sage bg-sage" : "border-dashed border-[#c9b9a6] bg-transparent"}`}
                        />
                    ))}
                </div>
            ) : (
                <div aria-hidden className="h-3 w-[260px] max-w-full overflow-hidden rounded-pill border-[1.5px] border-ink bg-paper">
                    <div className="h-full bg-sage transition-[width] duration-300" style={{ width: `${(got / total) * 100}%` }} />
                </div>
            )}
        </div>
    );
}
