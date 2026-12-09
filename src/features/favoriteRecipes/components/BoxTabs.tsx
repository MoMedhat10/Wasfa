import { KeyboardEvent, useRef } from "react";
import { SORT_OPTIONS, SortKey, Tab } from "../constants";

interface BoxTabsProps {
    tabs: { label: Tab; count: number }[];
    tab: Tab;
    onTab: (tab: Tab) => void;
    sort: SortKey;
    onSort: (sort: SortKey) => void;
}

export const tabId = (t: Tab) => `fav-tab-${t}`;
export const PANEL_ID = "fav-panel";

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23322a25' stroke-width='1.5'/%3E%3C/svg%3E")`;

/** File-folder divider tabs that sit on the box's top edge, plus the sort menu. */
export default function BoxTabs({ tabs, tab, onTab, sort, onSort }: BoxTabsProps) {
    const listRef = useRef<HTMLDivElement>(null);

    // Arrow keys move between tabs (and select them), as a tablist should.
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const i = tabs.findIndex((t) => t.label === tab);
        const next =
            e.key === "ArrowRight" ? (i + 1) % tabs.length
            : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length
            : e.key === "Home" ? 0
            : e.key === "End" ? tabs.length - 1
            : -1;
        if (next < 0) return;
        e.preventDefault();
        onTab(tabs[next].label);
        listRef.current?.querySelector<HTMLButtonElement>(`#${tabId(tabs[next].label)}`)?.focus();
    };

    return (
        <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
            <div
                ref={listRef}
                role="tablist"
                aria-label="Recipe level"
                onKeyDown={onKeyDown}
                className="relative z-[1] -mb-[1.5px] flex min-w-0 flex-[1_1_320px] items-end gap-1 overflow-x-auto px-3.5 pt-1.5 [scrollbar-width:none]"
            >
                {tabs.map(({ label, count }) => {
                    const sel = label === tab;
                    return (
                        <button
                            key={label}
                            id={tabId(label)}
                            type="button"
                            role="tab"
                            aria-selected={sel}
                            aria-controls={PANEL_ID}
                            tabIndex={sel ? 0 : -1}
                            onClick={() => !sel && onTab(label)}
                            className={`flex flex-none cursor-pointer items-baseline gap-2 whitespace-nowrap rounded-t-[10px] border-[1.5px] border-ink font-body text-[15px] text-ink outline-none transition-colors hover:bg-paper focus-visible:shadow-focus ${
                                sel ? "border-b-paper bg-paper px-[18px] py-3 font-medium" : "bg-[#efe2cf] px-4 py-[9px] font-normal"
                            }`}
                        >
                            {label}
                            <span className="text-xs text-ink-subtle">{count}</span>
                        </button>
                    );
                })}
            </div>
            <label className="flex flex-none items-center gap-2 pb-2.5 text-sm text-ink-muted">
                Sort
                <select
                    value={sort}
                    onChange={(e) => onSort(e.target.value as SortKey)}
                    className="cursor-pointer appearance-none rounded-pill border-[1.5px] border-ink bg-paper bg-no-repeat py-2 pl-3.5 pr-[34px] font-body text-sm text-ink outline-none focus-visible:shadow-focus"
                    style={{ backgroundImage: CHEVRON, backgroundPosition: "right 14px center" }}
                >
                    {SORT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
            </label>
        </div>
    );
}
