import useHeaderScroll from "@/common/hooks/useHeaderScroll";
import useMediaQuery from "@/common/hooks/useMediaQuery";
import { PLANS, PlanKey } from "@/features/profile/constants";
import { COMPARE_GROUPS, ORDER } from "../data/plans";

const GRID = "grid grid-cols-[minmax(170px,1.5fr)_repeat(3,minmax(130px,1fr))]";
const TINT = "#f3e6cf";

/** "What's in each": every plan side by side, the viewer's column tinted. */
export default function CompareTable({ current }: { current: PlanKey | null }) {
    const wide = useMediaQuery("(min-width: 760px)", true);
    const { hidden } = useHeaderScroll();
    const bg = (i: number) => (current && ORDER[i] === current ? TINT : "transparent");
    // Wide: the header rides under the nav pill (or the very top once the pill hides).
    // Narrow: the table scrolls in its own box, so it sticks to that box's top.
    const headTop = wide ? (hidden ? 0 : 76) : 0;

    return (
        <section aria-labelledby="compare-title" className="flex flex-col gap-[clamp(24px,3vw,36px)]">
            <div className="flex flex-col gap-2">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Side by side</span>
                <h2 id="compare-title" className="m-0 font-display text-[clamp(36px,4vw,56px)] font-normal leading-none tracking-[-.015em]">What’s in each</h2>
            </div>

            <div className={`border-b-[1.5px] border-ink ${wide ? "" : "max-h-[72vh] overflow-auto"}`}>
                <div role="table" aria-label="Plan comparison" className="flex min-w-[640px] flex-col">
                    <div
                        role="row"
                        className={`${GRID} sticky z-[3] border-y-[1.5px] border-ink bg-canvas shadow-[0_8px_16px_-12px_rgba(50,42,37,.35)] transition-[top] duration-[350ms] ease-out`}
                        style={{ top: headTop }}
                    >
                        <span role="columnheader" className="sticky left-0 z-[1] bg-canvas py-4 pr-4"><span className="sr-only">Feature</span></span>
                        {ORDER.map((p, i) => (
                            <div key={p} role="columnheader" className="flex flex-col gap-1 p-4" style={{ background: bg(i) }}>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-display text-[26px] leading-none">{PLANS[p].label}</span>
                                    {current === p && (
                                        <span className="whitespace-nowrap rounded-pill border-[1.5px] border-sage px-2 py-0.5 text-[11px] font-medium uppercase tracking-[.1em] text-sage">Yours</span>
                                    )}
                                </div>
                                <span className="text-sm text-ink-muted">{PLANS[p].price}</span>
                            </div>
                        ))}
                    </div>

                    {COMPARE_GROUPS.map((g) => (
                        <div key={g.group} role="rowgroup" className="flex flex-col">
                            <div role="row" className={GRID}>
                                <span role="rowheader" className="sticky left-0 bg-canvas pb-2 pr-4 pt-[22px] text-eyebrow font-medium uppercase tracking-[.14em] text-primary">{g.group}</span>
                                {ORDER.map((p, i) => <span key={p} role="cell" style={{ background: bg(i) }} />)}
                            </div>
                            {g.rows.map(([label, ...vals]) => (
                                <div key={label} data-row="" role="row" className={`${GRID} border-t border-dashed border-line text-body`}>
                                    <span role="rowheader" className="sticky left-0 bg-canvas py-[13px] pr-4">{label}</span>
                                    {vals.map((v, i) => (
                                        <span
                                            key={ORDER[i]}
                                            role="cell"
                                            className={`px-4 py-[13px] ${v === "—" ? "text-placeholder" : "text-ink"}`}
                                            style={{ background: bg(i) }}
                                        >
                                            {v === "—" ? <><span aria-hidden>—</span><span className="sr-only">Not included</span></>
                                                : v === "✓" ? <><span aria-hidden>✓</span><span className="sr-only">Included</span></>
                                                    : v}
                                        </span>
                                    ))}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <span className="text-label text-ink-muted">Prices in USD, billed monthly through Stripe. Cancel or switch any time from Manage billing.</span>
        </section>
    );
}
