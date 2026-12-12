import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";

/**
 * Entrance for the search page: the "I have…" card drops onto the desk, its rows slide in,
 * and the results heading rises. Skipped when the user prefers reduced motion.
 */
export default function useSearchMotion(rootRef: RefObject<HTMLElement>, reduced: boolean) {
    useLayoutEffect(() => {
        if (reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            // The list card carries an inline `rotate()` tilt from React; clearing transform would
            // wipe it, so it only clears opacity and ends at y:0 with its tilt kept.
            gsap.from("[data-list-card]", { y: 40, rotation: -5, opacity: 0, duration: 0.8, ease: "back.out(1.4)", clearProps: "opacity" });
            if (rootRef.current?.querySelector("[data-row]")) {
                gsap.from("[data-row]", { x: -14, opacity: 0, duration: 0.4, stagger: 0.07, delay: 0.3, ease: "power2.out", clearProps: "transform,opacity" });
            }
            gsap.from("[data-res-head] > *", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", clearProps: "transform,opacity" });
        }, rootRef);
        return () => ctx.revert();
    }, [rootRef, reduced]);
}

/** Recipe cards are dealt onto the page after the list or the sort changes. */
export function dealCards(scope: Element | null, reduced: boolean) {
    if (!scope || reduced) return;
    const cards = scope.querySelectorAll<HTMLElement>("[data-card]");
    if (!cards.length) return;
    // Cards are tilted inline too: animate y and opacity, clear only opacity.
    gsap.from(cards, { y: 26, opacity: 0, duration: 0.5, stagger: 0.035, ease: "back.out(1.5)", overwrite: "auto", clearProps: "opacity" });
}

/** A newly written row slides in from the margin. */
export function rowIn(el: Element | null | undefined, reduced: boolean) {
    if (!el || reduced) return;
    gsap.from(el, { x: -16, opacity: 0, duration: 0.4, ease: "power2.out", clearProps: "transform,opacity" });
}

/** A crossed-off row slides out before it leaves the list. */
export function rowOut(el: Element | null | undefined, reduced: boolean, done: () => void) {
    if (!el || reduced) return done();
    gsap.to(el, {
        x: 24, opacity: 0, duration: 0.22, ease: "power2.in",
        onComplete: () => { gsap.set(el, { clearProps: "transform,opacity" }); done(); },
    });
}
