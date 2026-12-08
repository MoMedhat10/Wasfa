import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ORDER, CARD_COPY } from "../data/plans";

gsap.registerPlugin(ScrollTrigger);

/**
 * Entrance for the plans page, run once the viewer's plan is known: the hero
 * rises in, the index cards fall onto the table, the "YOURS" stamp thumps down
 * on the current plan (and its card shakes), then comparison rows and FAQ
 * notes come in as they scroll into view. Skipped with reduced motion.
 */
export default function usePlansMotion(rootRef: RefObject<HTMLElement>, ready: boolean, reduced: boolean) {
    useLayoutEffect(() => {
        if (!ready || reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            const cards = gsap.utils.toArray<HTMLElement>("[data-plan-card]");
            cards.forEach((c) => (c.dataset.entering = "1"));
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
                .from("[data-hero] > *", { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, clearProps: "transform,opacity" })
                .from("[data-usage]", { y: 24, opacity: 0, duration: 0.6, clearProps: "transform,opacity" }, 0.2)
                .from("[data-usage-bar]", { scaleX: 0, transformOrigin: "left", duration: 0.9, clearProps: "transform" }, 0.5)
                // The cards carry an inline rotate() tilt from React, so only opacity is cleared;
                // GSAP ends them on that same tilt.
                .from(cards, {
                    y: 90,
                    rotation: (i: number) => CARD_COPY[ORDER[i]].dropTilt,
                    opacity: 0,
                    duration: 0.85,
                    stagger: 0.11,
                    ease: "back.out(1.25)",
                    clearProps: "opacity",
                    onComplete: () => cards.forEach((c) => delete c.dataset.entering),
                }, 0.25);
            const stamp = rootRef.current?.querySelector<HTMLElement>("[data-stamp]");
            const stamped = stamp?.closest<HTMLElement>("[data-plan-card]");
            if (stamp && stamped) {
                tl.fromTo(stamp,
                    { scale: 2.4, opacity: 0, rotation: -22 },
                    { scale: 1, opacity: 1, rotation: -9, duration: 0.42, ease: "power4.in" }, 1.15)
                    .to(stamped, { x: 3, duration: 0.05, yoyo: true, repeat: 3, ease: "none", immediateRender: false });
            }

            reveal("[data-row]", { x: -16, opacity: 0, duration: 0.45, stagger: 0.035, ease: "power2.out", clearProps: "transform,opacity" }, "top 88%");
            // Notes keep their inline tilt too: clear opacity only.
            reveal("[data-note]", { y: -36, scale: 1.08, opacity: 0, duration: 0.55, stagger: 0.08, ease: "back.out(1.6)", clearProps: "opacity" }, "top 90%");
        }, rootRef);
        const root = rootRef.current;
        return () => {
            ctx.revert();
            root.querySelectorAll<HTMLElement>("[data-plan-card]").forEach((c) => delete c.dataset.entering);
        };
    }, [rootRef, ready, reduced]);
}

/** Animate every match of `selector` in from `vars` when the first one scrolls into view (once). */
function reveal(selector: string, vars: gsap.TweenVars, start: string) {
    const els = gsap.utils.toArray<HTMLElement>(selector);
    if (!els.length) return;
    gsap.from(els, { ...vars, scrollTrigger: { trigger: els[0], start, once: true } });
}

/** A plan card straightens and lifts off the table while hovered, then settles back to its tilt. */
export function cardSwing(el: HTMLElement, on: boolean, tilt: number, shadow: string, reduced: boolean) {
    // Mid-entrance, a hover tween would kill the drop and leave the card half faded.
    if (reduced || el.dataset.entering) return;
    gsap.killTweensOf(el, "rotation,y,boxShadow");
    gsap.to(el, on
        ? { rotation: 0, y: -8, boxShadow: `10px 12px 0 ${shadow}`, duration: 0.35, ease: "back.out(2)" }
        : { rotation: tilt, y: 0, boxShadow: `6px 6px 0 ${shadow}`, duration: 0.45, ease: "back.out(2)" });
}
