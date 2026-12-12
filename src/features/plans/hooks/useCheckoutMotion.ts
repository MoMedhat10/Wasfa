import { RefObject, useLayoutEffect, useRef } from "react";
import gsap from "gsap";


export default function useCheckoutMotion(rootRef: RefObject<HTMLElement>, stage: string | null, reduced: boolean) {
    const dropped = useRef(false);

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!stage || reduced || !root) return;
        const run: { tl?: gsap.core.Timeline } = {};
        const ctx = gsap.context(() => {
            const tl = (run.tl = gsap.timeline({ defaults: { ease: "power3.out" } }));
            const card = root.querySelector<HTMLElement>("[data-checkout-card]");
            let at = 0;
            if (card && !dropped.current) {
                dropped.current = true;
                // The card's tilt is an inline rotate() from React: GSAP ends on it, so only opacity is cleared.
                tl.from(card, { y: 80, rotation: Number(card.dataset.drop ?? -8), opacity: 0, duration: 0.85, ease: "back.out(1.25)", clearProps: "opacity" });
                at = 0.3;
            }
            tl.from("[data-in]", { y: 16, opacity: 0, duration: 0.5, stagger: 0.07, clearProps: "transform,opacity" }, at);
            if (root.querySelector("[data-row]")) {
                tl.from("[data-row]", { x: -16, opacity: 0, duration: 0.4, stagger: 0.06, ease: "power2.out", clearProps: "transform,opacity" }, at + 0.2);
            }
            const stamp = root.querySelector<HTMLElement>("[data-stamp]");
            if (stamp) {
                const tilt = Number(stamp.dataset.tilt ?? -9);
                tl.fromTo(stamp,
                    { scale: 2.4, opacity: 0, rotation: tilt - 13 },
                    { scale: 1, opacity: 1, rotation: tilt, duration: 0.42, ease: "power4.in" }, at + 0.45);
                if (card) tl.to(card, { x: 3, duration: 0.05, yoyo: true, repeat: 3, ease: "none", immediateRender: false });
            }
        }, root);
        return () => {
            // Torn down before the card landed (StrictMode's re-run, or a quick stage change): let the next run drop it.
            if (run.tl && run.tl.progress() < 1) dropped.current = false;
            ctx.revert();
        };
    }, [rootRef, stage, reduced]);
}
