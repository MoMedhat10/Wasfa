import { useLayoutEffect } from "react";
import gsap from "gsap";

/**
 * Magnetic `[data-magnet]` buttons: while a mouse pointer is near one, it
 * leans towards the pointer, then springs back once the pointer leaves.
 * Skipped entirely when the user prefers reduced motion.
 */
export default function useMagnet(reduced: boolean) {
    useLayoutEffect(() => {
        if (reduced) return;

        type Magnet = { x: gsap.QuickToFunc; y: gsap.QuickToFunc; active: boolean };
        const magnets = new Map<HTMLElement, Magnet>();

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            document.querySelectorAll<HTMLElement>("[data-magnet]").forEach((el) => {
                const r = el.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height / 2);
                const near = Math.abs(dx) < r.width / 2 + 24 && Math.abs(dy) < r.height / 2 + 24;
                let m = magnets.get(el);
                if (!m) {
                    m = {
                        x: gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" }),
                        y: gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" }),
                        active: false,
                    };
                    magnets.set(el, m);
                }
                if (near || m.active) {
                    m.x(near ? dx * 0.28 : 0);
                    m.y(near ? dy * 0.35 : 0);
                    m.active = near;
                }
            });
        };

        window.addEventListener("pointermove", onMove);
        return () => {
            window.removeEventListener("pointermove", onMove);
            magnets.forEach((_m, el) => {
                gsap.killTweensOf(el);
                gsap.set(el, { clearProps: "transform" });
            });
        };
    }, [reduced]);
}
