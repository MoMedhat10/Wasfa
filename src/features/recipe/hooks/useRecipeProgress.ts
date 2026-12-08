import { useCallback, useEffect, useMemo, useState } from "react";

type Stored = { got: number[]; done: number[] };

const EMPTY: Stored = { got: [], done: [] };
const storageKey = (id: string) => `wasfa:recipe-progress:${id}`;

const isIndexList = (v: unknown): v is number[] =>
    Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 0);

function read(id: string | undefined): Stored {
    if (!id) return EMPTY;
    try {
        const parsed = JSON.parse(localStorage.getItem(storageKey(id)) ?? "null");
        return {
            got: isIndexList(parsed?.got) ? parsed.got : [],
            done: isIndexList(parsed?.done) ? parsed.done : [],
        };
    } catch {
        return EMPTY;
    }
}

const toggleIn = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);


export default function useRecipeProgress(recipeId: string | undefined, ingredientCount: number, stepCount: number) {
    const [state, setState] = useState(() => ({ id: recipeId, ...read(recipeId) }));

    if (state.id !== recipeId) setState({ id: recipeId, ...read(recipeId) });

    useEffect(() => {
        if (!state.id) return;
        try {
            if (state.got.length || state.done.length) {
                localStorage.setItem(storageKey(state.id), JSON.stringify({ got: state.got, done: state.done }));
            } else {
                localStorage.removeItem(storageKey(state.id));
            }
        } catch {
        }
    }, [state]);

    const got = useMemo(() => new Set(state.got.filter((i) => i < ingredientCount)), [state.got, ingredientCount]);
    const done = useMemo(() => new Set(state.done.filter((i) => i < stepCount)), [state.done, stepCount]);

    const toggleGot = useCallback((i: number) => setState((s) => ({ ...s, got: toggleIn(s.got, i) })), []);
    const toggleDone = useCallback((i: number) => setState((s) => ({ ...s, done: toggleIn(s.done, i) })), []);
    const resetDone = useCallback(() => setState((s) => ({ ...s, done: [] })), []);

    return { got, done, toggleGot, toggleDone, resetDone };
}
