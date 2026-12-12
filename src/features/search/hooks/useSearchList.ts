import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const MAX_ITEMS = 15;

const parse = (raw: string | null) =>
    [...new Set((raw ?? "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean))].slice(0, MAX_ITEMS);

/**
 * The "I have…" list, kept in the URL (`/search?have=rice,onion`) so a search can be
 * shared or reloaded. Edits replace the history entry rather than piling up Back steps.
 */
export default function useSearchList() {
    const [params, setParams] = useSearchParams();
    const raw = params.get("have");
    const list = useMemo(() => parse(raw), [raw]);

    const setList = useCallback((next: string[]) => {
        setParams(prev => {
            const p = new URLSearchParams(prev);
            if (next.length) p.set("have", next.slice(0, MAX_ITEMS).join(","));
            else p.delete("have");
            return p;
        }, { replace: true });
    }, [setParams]);

    /** Adds one or more comma-separated items; returns false when nothing new was added. */
    const add = useCallback((text: string) => {
        const next = [...list];
        parse(text).forEach(n => { if (!next.includes(n)) next.push(n); });
        if (next.length === list.length) return false;
        setList(next);
        return true;
    }, [list, setList]);

    const remove = useCallback((name: string) => setList(list.filter(n => n !== name)), [list, setList]);

    return { list, setList, add, remove, full: list.length >= MAX_ITEMS };
}
