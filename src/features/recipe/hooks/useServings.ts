import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/** The most a recipe can be scaled to: four times over, and never fewer than 24 servings. */
export const maxServings = (original: number) => Math.max(24, original * 4);

/**
 * How many servings the cook is making, kept in the URL (`/recipe/42?serves=6`) so a scaled
 * recipe can be shared, reloaded and printed. Without the parameter it's the recipe's own servings.
 */
export default function useServings(original: number | undefined) {
    const [params, setParams] = useSearchParams();
    const base = original && original > 0 ? original : 1;
    const asked = Math.round(Number(params.get("serves")));
    const serves = asked >= 1 ? Math.min(asked, maxServings(base)) : base;

    const setServes = useCallback((next: number) => {
        setParams(prev => {
            const p = new URLSearchParams(prev);
            if (next === base) p.delete("serves");
            else p.set("serves", String(next));
            return p;
        }, { replace: true });
    }, [setParams, base]);

    return { serves, setServes, factor: serves / base, scaled: serves !== base };
}
