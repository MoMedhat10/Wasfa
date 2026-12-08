import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";

const NOTE_SHADOW = "0 1px 2px rgba(50,42,37,.12), 0 10px 22px rgba(50,42,37,.1)";
const NOTE_SHADOW_LIFTED = "0 2px 4px rgba(50,42,37,.1), 0 26px 40px rgba(50,42,37,.18)";

/**
 * Entrance for the recipe page, run once the recipe has rendered: the card
 * drops in, then ingredients, steps and notes stagger in. Skipped when the
 * user prefers reduced motion.
 */
export default function useRecipeMotion(rootRef: RefObject<HTMLElement>, ready: boolean, reduced: boolean) {
    useLayoutEffect(() => {
        if (!ready || reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            gsap.timeline({ defaults: { ease: "power3.out" } })
                .from("[data-recipe-card]", { y: 70, rotate: -2.5, opacity: 0, duration: 0.9, clearProps: "transform,opacity" })
                .from("[data-ing]", { x: -14, opacity: 0, duration: 0.4, stagger: 0.04, clearProps: "transform,opacity" }, "-=0.45")
                .from("[data-step]", { y: 10, opacity: 0, duration: 0.4, stagger: 0.06, clearProps: "transform,opacity" }, "<0.1")
                .from("[data-note]", { y: -40, scale: 1.08, opacity: 0, duration: 0.55, stagger: 0.09, ease: "back.out(1.6)", clearProps: "opacity,scale,y" }, 0.35);
        }, rootRef);
        return () => ctx.revert();
    }, [rootRef, ready, reduced]);
}

/** A quick springy scale, e.g. on the Save heart. */
export function bump(el: Element | null, reduced: boolean) {
    if (!el || reduced) return;
    gsap.fromTo(el, { scale: 1.35 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
}

/** Lift-and-wobble while a sticky note is hovered; settle back to its tilt afterwards. */
export function noteHover(el: HTMLElement, on: boolean, baseRotation: number, reduced: boolean) {
    if (reduced) return;
    gsap.killTweensOf(el);
    if (!on) {
        gsap.to(el, { y: 0, scale: 1, rotation: baseRotation, boxShadow: NOTE_SHADOW, duration: 0.45, ease: "back.out(2)" });
        return;
    }
    const d = baseRotation < 0 ? 1 : -1;
    gsap.timeline()
        .to(el, { y: -10, scale: 1.04, boxShadow: NOTE_SHADOW_LIFTED, duration: 0.25, ease: "power2.out" }, 0)
        .to(el, { rotation: baseRotation + d * 5, duration: 0.18, ease: "power2.out" }, 0)
        .to(el, { rotation: baseRotation - d * 2.5, duration: 0.22, ease: "sine.inOut" })
        .to(el, { rotation: baseRotation + d * 1.2, duration: 0.22, ease: "sine.inOut" })
        .to(el, { rotation: 0, duration: 0.3, ease: "power2.out" });
}

/** Notes dropping onto the board (new page of notes, or a freshly pinned note). */
export function dropInNotes(els: Element[], reduced: boolean, emphatic = false) {
    if (reduced || !els.length) return;
    gsap.from(els, emphatic
        ? { y: -40, scale: 1.1, opacity: 0, duration: 0.55, ease: "back.out(1.6)", clearProps: "opacity,scale,y" }
        : { y: -24, opacity: 0, duration: 0.45, stagger: 0.06, ease: "back.out(1.6)", clearProps: "opacity,y" });
}

export { NOTE_SHADOW };
