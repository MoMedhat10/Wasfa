import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";

/**
 * Entrance for the favourites page, run once the box has loaded: the heading rises in,
 * the meter's slots pop up, then the box slides up and its cards drop in.
 * Skipped when the user prefers reduced motion.
 */
export default function useFavoritesMotion(rootRef: RefObject<HTMLElement>, ready: boolean, reduced: boolean) {
    useLayoutEffect(() => {
        if (!ready || reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-fav-head] > *", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", clearProps: "transform,opacity" });
            if (rootRef.current?.querySelector("[data-slot]")) {
                gsap.from("[data-slot]", { scaleY: 0, transformOrigin: "50% 100%", duration: 0.35, stagger: 0.03, ease: "back.out(2)", clearProps: "transform" });
            }
            if (rootRef.current?.querySelector("[data-box-frame]")) {
                gsap.from("[data-box-frame]", { y: 40, opacity: 0, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity" });
            }
            // Cards carry an inline `rotate()` tilt from React; clearing any transform prop would
            // wipe it, so these only clear opacity and end at y:0 with the tilt kept.
            if (rootRef.current?.querySelector("[data-box]")) {
                gsap.from("[data-box]", { y: 50, opacity: 0, duration: 0.6, stagger: 0.06, delay: 0.2, ease: "back.out(1.4)", clearProps: "opacity" });
            }
            if (rootRef.current?.querySelector("[data-ghost]")) {
                gsap.from("[data-ghost]", { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.15, ease: "power3.out", clearProps: "opacity" });
            }
        }, rootRef);
        return () => ctx.revert();
    }, [rootRef, ready, reduced]);
}

/** After a tab or sort change, the cards drop back into the box. */
export function reshuffle(root: HTMLElement | null, reduced: boolean) {
    if (!root || reduced) return;
    const cards = root.querySelectorAll<HTMLElement>("[data-box]:not([data-dropping])");
    if (!cards.length) return;
    gsap.from(cards, { y: -24, opacity: 0, duration: 0.45, stagger: 0.04, ease: "back.out(1.6)", overwrite: "auto", clearProps: "opacity" });
}
