import { KeyboardEvent, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { IngredientName, SearchQuota } from "../types";
import { rowIn, rowOut } from "../hooks/useSearchMotion";
import { quotaLine } from "../utils/quota";

interface ListCardProps {
    list: string[];
    /** Adds comma-separated text; false when nothing new went on the list. */
    onAdd: (text: string) => boolean;
    onRemove: (name: string) => void;
    onClear: () => void;
    /** Searches the list as written (one of today's searches). */
    onSearch: () => void;
    /** The list is new: searching it would show something different. */
    dirty: boolean;
    /** Today's searches; undefined while loading. */
    quota?: SearchQuota;
    names: IngredientName[];
    full: boolean;
    reduced: boolean;
}

const MAX_SUGGESTIONS = 5;

/** The "I have…" notepad: a numbered shopping-list card the cook writes their ingredients on. */
export default function ListCard({ list, onAdd, onRemove, onClear, onSearch, dirty, quota, names, full, reduced }: ListCardProps) {
    const id = useId();
    const listboxId = `${id}-sugg`;
    const rowsRef = useRef<HTMLDivElement>(null);
    const [draft, setDraft] = useState("");
    // Highlighted suggestion; -1 hides the list (after blur or Escape).
    const [hi, setHi] = useState(0);
    const q = draft.trim().toLowerCase();

    const sugg = useMemo(() => {
        if (!q) return [];
        return names
            .filter(n => n.name.includes(q) && !list.includes(n.name))
            // Closest first: starts with what was typed, then shortest ("eggs" before "eggplant"), then most used.
            .sort((a, b) =>
                Number(b.name.startsWith(q)) - Number(a.name.startsWith(q)) ||
                a.name.length - b.name.length ||
                b.count - a.count)
            .slice(0, MAX_SUGGESTIONS);
    }, [names, list, q]);
    const open = sugg.length > 0 && hi >= 0;
    const outOfSearches = quota?.remaining === 0;
    const canSearch = dirty && !outOfSearches;

    // Slide in a row the cook just wrote.
    const lastLen = useRef(list.length);
    useLayoutEffect(() => {
        if (list.length > lastLen.current) {
            const rows = rowsRef.current?.querySelectorAll("[data-row]");
            rowIn(rows?.[rows.length - 1], reduced);
        }
        lastLen.current = list.length;
    }, [list.length, reduced]);

    const add = (text: string) => {
        onAdd(text);
        setDraft("");
        setHi(0);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            const pick = open ? sugg[hi] : undefined;
            if (pick || q) add(pick ? pick.name : draft);
            // Enter on an empty line: the list is written, search it.
            else if (canSearch) onSearch();
        } else if (e.key === ",") {
            e.preventDefault();
            if (q) add(draft);
        } else if (e.key === "ArrowDown" && sugg.length) {
            e.preventDefault();
            setHi(h => Math.min(sugg.length - 1, Math.max(0, h) + 1));
        } else if (e.key === "ArrowUp" && sugg.length) {
            e.preventDefault();
            setHi(h => Math.max(0, h - 1));
        } else if (e.key === "Escape") {
            if (open) setHi(-1);
            else setDraft("");
        } else if (e.key === "Backspace" && !draft && list.length) {
            onRemove(list[list.length - 1]);
        }
    };

    return (
        <div
            data-list-card=""
            className="relative flex flex-col rounded-[4px] border-[1.5px] border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]"
            style={{ transform: "rotate(-0.8deg)" }}
        >
            {/* The red margin line of a notepad. */}
            <span aria-hidden="true" className="absolute bottom-0 left-[54px] top-0 w-[1.5px] bg-[#e8b4a4]" />

            <div className="flex items-baseline justify-between gap-3 border-b-[1.5px] border-ink pb-3 pl-[66px] pr-5 pt-[22px]">
                <h2 id={`${id}-title`} className="m-0 font-display text-[32px] font-normal leading-none">I have…</h2>
                <span className="whitespace-nowrap text-[13px] text-ink-muted">
                    {list.length ? `${list.length} ${list.length === 1 ? "thing" : "things"}` : "empty"}
                </span>
            </div>

            <div ref={rowsRef} className="flex flex-col">
                <ol aria-labelledby={`${id}-title`} className="m-0 flex list-none flex-col p-0">
                    {list.map((label, i) => (
                        <li key={label} data-row="" className="flex h-12 items-center gap-3.5 border-b border-[#e4d9ca] pl-[18px] pr-2.5">
                            <span aria-hidden="true" className="w-7 flex-none text-right font-display text-lg text-primary">{i + 1}.</span>
                            <span className="min-w-0 flex-1 truncate text-lg">{label}</span>
                            <button
                                type="button"
                                aria-label={`Remove ${label}`}
                                title="Remove"
                                onClick={(e) => {
                                    const row = e.currentTarget.closest("[data-row]");
                                    rowOut(row, reduced, () => onRemove(label));
                                }}
                                className="size-9 flex-none cursor-pointer rounded-full border-[1.5px] border-transparent bg-transparent p-0 text-[15px] leading-none text-ink-subtle outline-none transition-colors hover:border-ink hover:text-primary focus-visible:shadow-focus"
                            >
                                ✕
                            </button>
                        </li>
                    ))}
                </ol>

                <div className="relative flex h-[52px] items-center gap-3.5 border-b border-[#e4d9ca] pl-[18px] pr-2.5">
                    <span aria-hidden="true" className="w-7 flex-none text-right font-display text-lg text-[#c9b9a6]">{list.length + 1}.</span>
                    <input
                        role="combobox"
                        aria-label="Add an ingredient"
                        aria-autocomplete="list"
                        aria-expanded={open}
                        aria-controls={listboxId}
                        aria-activedescendant={open ? `${id}-opt-${hi}` : undefined}
                        autoComplete="off"
                        value={draft}
                        disabled={full}
                        placeholder={full ? "That’s plenty to go on" : list.length ? "add another…" : "e.g. chicken, rice"}
                        onChange={(e) => { setDraft(e.target.value); setHi(0); }}
                        onKeyDown={onKeyDown}
                        onBlur={() => setHi(-1)}
                        onFocus={() => setHi(0)}
                        className="-ml-1.5 h-[38px] w-0 min-w-0 flex-1 rounded-control border-none bg-transparent px-1.5 font-body text-lg text-ink outline-none placeholder:text-placeholder focus:bg-[#f8eedc] disabled:cursor-not-allowed"
                    />
                    {q && (
                        <button
                            type="button"
                            onClick={() => add(draft)}
                            className="flex-none cursor-pointer whitespace-nowrap rounded-pill border-none bg-ink px-3.5 py-2 font-body text-sm font-medium text-canvas outline-none transition-colors hover:bg-primary focus-visible:shadow-focus"
                        >
                            Add ⏎
                        </button>
                    )}
                    <div
                        id={listboxId}
                        role="listbox"
                        aria-label="Suggestions"
                        hidden={!open}
                        className="absolute left-[54px] right-2.5 top-[calc(100%+4px)] z-10 flex flex-col rounded-[4px] border-[1.5px] border-ink bg-paper p-1 shadow-[4px_4px_0_var(--color-ink)]"
                    >
                        {open && sugg.map((s, i) => (
                            <div
                                key={s.name}
                                id={`${id}-opt-${i}`}
                                role="option"
                                aria-selected={i === hi}
                                // mousedown, so the pick lands before the input's blur closes the list.
                                onMouseDown={(e) => { e.preventDefault(); add(s.name); }}
                                onMouseEnter={() => setHi(i)}
                                className={`flex cursor-pointer items-baseline justify-between gap-3 rounded-[3px] px-2.5 py-[9px] text-base ${i === hi ? "bg-[#f8eedc]" : ""}`}
                            >
                                <span>{s.name}</span>
                                <span className="whitespace-nowrap text-xs text-ink-muted">
                                    in {s.count} recipe{s.count === 1 ? "" : "s"}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-2 pl-[66px] pr-[18px] pt-4">
                <button
                    type="button"
                    data-magnet={canSearch ? "" : undefined}
                    disabled={!canSearch}
                    onClick={onSearch}
                    className="cursor-pointer self-start rounded-pill border-none bg-primary px-[22px] py-3 font-body text-[15px] font-medium text-white outline-none transition-colors hover:bg-primary-hover focus-visible:shadow-focus disabled:cursor-not-allowed disabled:bg-[#d8ccbd] disabled:text-ink-muted"
                >
                    Search recipes →
                </button>
                {quota && (
                    <span role="status" className={`text-[13px] ${outOfSearches ? "font-medium text-primary" : "text-ink-muted"}`}>
                        {quotaLine(quota)}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 pb-4 pl-[66px] pr-[18px] pt-3">
                <span className="text-[13px] text-ink-muted">Salt, oil &amp; spices assumed.</span>
                {list.length > 0 && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="cursor-pointer whitespace-nowrap border-none bg-transparent px-0 py-1.5 font-body text-[13px] text-primary underline outline-none focus-visible:shadow-focus"
                    >
                        Clear list
                    </button>
                )}
            </div>
        </div>
    );
}
