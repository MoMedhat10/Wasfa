import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";

/**
 * Entrance for the 404 notepad: the card drops onto the desk, its rows slide in from the margin,
 * then a pen line crosses off the address that wasn't found. Skipped when the user prefers
 * reduced motion; the strike line is then simply drawn.
 */
export default function useNotFoundMotion(rootRef: RefObject<HTMLElement>, reduced: boolean) {
    useLayoutEffect(() => {
        if (reduced || !rootRef.current) return;
        const ctx = gsap.context(() => {
            const tl = gsap.timeline();
            // The card carries an inline `rotate()` tilt from React: clear only opacity so the tilt survives.
            tl.from("[data-notepad]", { y: 40, rotation: -5, opacity: 0, duration: 0.8, ease: "back.out(1.4)", clearProps: "opacity" })
                .from("[data-row]", { x: -14, opacity: 0, duration: 0.4, stagger: 0.07, ease: "power2.out", clearProps: "transform,opacity" }, 0.3)
                .from("[data-strike]", { backgroundSize: "0% 2px", duration: 0.45, ease: "power2.inOut", clearProps: "backgroundSize" }, 0.75);
        }, rootRef);
        return () => ctx.revert();
    }, [rootRef, reduced]);
}
