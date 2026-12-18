import { RefObject, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/** Notes carry an inline `rotate()` tilt from React: animate y/scale, clear only opacity, so the tilt survives. */
const PIN_IN: gsap.TweenVars = { y: -36, scale: 1.08, opacity: 0, duration: 0.55, ease: "back.out(1.6)", clearProps: "opacity" };

/**
 * Motion for the shopping list board: the heading rises and the notes are pinned up one
 * after another once the list has loaded; a recipe added later gets its own note pinned in.
 * Skipped when the user prefers reduced motion.
 */
export default function useListMotion(rootRef: RefObject<HTMLElement>, noteKeys: string[] | null, reduced: boolean) {
    const seen = useRef<Set<string> | null>(null);

    // The heading, once on arrival.
    useLayoutEffect(() => {
        if (reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-list-head] > *", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", clearProps: "transform,opacity" });
        }, rootRef);
        return () => ctx.revert();
    }, [rootRef, reduced]);

    const keys = noteKeys?.join("|") ?? null;
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (keys === null || !root) return;
        const current = keys.split("|");
        const first = seen.current === null;
        const fresh = first ? current : current.filter(k => !seen.current!.has(k));
        seen.current = new Set(current);
        if (reduced || !fresh.length) return;

        const els = fresh
            .map(k => root.querySelector<HTMLElement>(`[data-note-key="${CSS.escape(k)}"]`))
            .filter((el): el is HTMLElement => !!el);
        if (els.length) gsap.from(els, { ...PIN_IN, stagger: 0.08, delay: first ? 0.15 : 0 });
    }, [rootRef, keys, reduced]);
}
