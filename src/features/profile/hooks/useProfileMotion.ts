import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CARD_SHADOW = "5px 5px 0 #322a25";
const CARD_SHADOW_LIFTED = "9px 11px 0 #322a25";

/**
 * Entrance for the profile page, run once the user has loaded: the library
 * card and plan panel rise in, the membership stamp thumps down (and the
 * card shakes), then saved cards and notes drop in as they scroll into view.
 * Skipped when the user prefers reduced motion.
 */
export default function useProfileMotion(rootRef: RefObject<HTMLElement>, ready: boolean, reduced: boolean) {
    useLayoutEffect(() => {
        if (!ready || reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
                .from("[data-lib-card]", { y: 60, rotate: -2, opacity: 0, duration: 0.9, clearProps: "transform,opacity" })
                .from("[data-plan-panel]", { y: 40, opacity: 0, duration: 0.7, clearProps: "transform,opacity" }, 0.15);
            if (rootRef.current?.querySelector("[data-stamp]")) {
                tl.fromTo("[data-stamp]",
                    { scale: 2.4, opacity: 0, rotation: -22 },
                    { scale: 1, opacity: 1, rotation: -9, duration: 0.42, ease: "power4.in" }, 0.75)
                    // A `to` (not `fromTo`): it must not render or snapshot the card up front, while the
                    // entrance above still has it at y:60 / rotate:-2, or a revert would restore that tilt.
                    .to("[data-lib-card]", { x: 3, duration: 0.05, yoyo: true, repeat: 3, ease: "none", immediateRender: false, clearProps: "transform" });
            }

            // Saved cards, notes and ghost cards carry an inline `rotate()` tilt from React.
            // Clearing any transform prop (y, scale…) wipes the whole `transform`, tilt
            // included, so these only clear opacity; they end at y:0 / scale:1 with the tilt kept.
            reveal("[data-box]", { y: 50, opacity: 0, duration: 0.6, stagger: 0.07, ease: "back.out(1.4)", clearProps: "opacity" }, "top 88%");
            reveal("[data-note]", { y: -36, scale: 1.08, opacity: 0, duration: 0.55, stagger: 0.08, ease: "back.out(1.6)", clearProps: "opacity" }, "top 90%");
            // Empty-box drawer: divider tabs pop up, blank cards settle in.
            reveal("[data-tab]", { y: 14, opacity: 0, duration: 0.45, stagger: 0.06, ease: "back.out(1.6)", clearProps: "transform,opacity" }, "top 92%");
            reveal("[data-ghost]", { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", clearProps: "opacity" }, "top 92%");
        }, rootRef);
        const root = rootRef.current;
        return () => {
            ctx.revert();
            // React sets no inline transform/opacity on these, so a clean slate is always safe.
            gsap.set(root.querySelectorAll("[data-lib-card],[data-plan-panel]"), { clearProps: "transform,opacity" });
        };
    }, [rootRef, ready, reduced]);
}

/** Animate every match of `selector` in from `vars` when the first one scrolls into view (once). */
function reveal(selector: string, vars: gsap.TweenVars, start: string) {
    const els = gsap.utils.toArray<HTMLElement>(selector);
    if (!els.length) return;
    gsap.from(els, { ...vars, scrollTrigger: { trigger: els[0], start, once: true } });
}

/** A saved card straightens and lifts off the page while hovered, then settles back to its tilt. */
export function cardHover(el: HTMLElement, on: boolean, tilt: number, reduced: boolean) {
    // A falling card slides out from under the pointer; a hover tween here would kill the drop.
    if (reduced || el.dataset.dropping) return;
    gsap.killTweensOf(el);
    gsap.to(el, on
        ? { rotation: 0, y: -6, boxShadow: CARD_SHADOW_LIFTED, duration: 0.35, ease: "back.out(2)" }
        : { rotation: tilt, y: 0, boxShadow: CARD_SHADOW, duration: 0.45, ease: "back.out(2)" });
}

/** A removed card tips over and falls away; `done` runs once it is gone (straight away with reduced motion). */
export function cardDrop(el: HTMLElement | null, reduced: boolean, done: () => void) {
    if (!el || reduced) return done();
    if (el.dataset.dropping) return; // already on its way out
    el.dataset.dropping = "1";
    let called = false;
    const finish = () => {
        if (called) return;
        called = true;
        done();
    };
    gsap.killTweensOf(el);
    // onInterrupt too: if anything kills the tween early, the removal still goes through.
    gsap.to(el, { y: 40, rotation: "+=8", opacity: 0, duration: 0.32, ease: "power2.in", onComplete: finish, onInterrupt: finish });
}
