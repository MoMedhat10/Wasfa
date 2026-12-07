import { useCallback, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { registerLenis, scrollToY } from "@/common/lib/smoothScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Page-wide motion for the home page: Lenis smooth scrolling (driven by the
 * GSAP ticker so ScrollTrigger stays in sync) and magnetic `[data-magnet]`
 * buttons. Everything is skipped when the user prefers reduced motion.
 * Returns a `scrollToId` that goes through Lenis when it is running.
 */
export default function useHomeMotion(reduced: boolean) {
    useLayoutEffect(() => {
        window.scrollTo(0, 0);
        if (reduced) return;

        const lenis = new Lenis({ lerp: 0.1 });
        registerLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(tick);
            gsap.ticker.lagSmoothing(500, 33);
            lenis.destroy();
            registerLenis(null);
        };
    }, [reduced]);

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

    return useCallback((id: string) => {
        const el = document.getElementById(id);
        if (!el) return;
        scrollToY(el.getBoundingClientRect().top + window.scrollY - 40);
    }, []);
}
