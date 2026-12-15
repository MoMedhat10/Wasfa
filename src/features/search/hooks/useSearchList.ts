import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

const MAX_ITEMS = 15;

const parse = (raw: string | null) =>
    [...new Set((raw ?? "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean))].slice(0, MAX_ITEMS);

const sameSet = (a: string[], b: string[]) => [...a].sort().join(",") === [...b].sort().join(",");

/**
 * The "I have…" list, in two parts:
 *  - `searched`: what was last searched, kept in the URL (`/search?have=rice,onion`) so a search
 *    can be shared or reloaded. Edits replace the history entry rather than piling up Back steps.
 *  - `list`: what the cook is writing. Editing it is free; `search()` sends it, which counts
 *    against today's searches.
 */
export default function useSearchList() {
    const [params, setParams] = useSearchParams();
    const raw = params.get("have");
    const searched = useMemo(() => parse(raw), [raw]);
    const [list, setList] = useState<string[]>(searched);

    // Follow the URL when it changes from outside (Back/Forward, a shared link).
    useEffect(() => setList(searched), [searched]);

    const setSearched = useCallback((next: string[]) => {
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
        setList(next.slice(0, MAX_ITEMS));
        return true;
    }, [list]);

    const remove = useCallback((name: string) => setList(l => l.filter(n => n !== name)), []);

    /** Empties the list and the results (an empty list isn't a search). */
    const clear = useCallback(() => { setList([]); setSearched([]); }, [setSearched]);

    /** Searches the list as written. */
    const search = useCallback(() => { if (list.length) setSearched(list); }, [list, setSearched]);

    /** Writes and searches a whole list at once (a starter combination). */
    const searchFor = useCallback((items: string[]) => { setList(items); setSearched(items); }, [setSearched]);

    return {
        list,
        searched,
        add,
        remove,
        clear,
        search,
        searchFor,
        /** The list differs from what's on screen, so Search would show something new. */
        dirty: list.length > 0 && !sameSet(list, searched),
        full: list.length >= MAX_ITEMS,
    };
}
