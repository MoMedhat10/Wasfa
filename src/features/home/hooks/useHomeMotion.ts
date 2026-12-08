import { useCallback, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { registerLenis, scrollToY } from "@/common/lib/smoothScroll";
import useMagnet from "@/common/hooks/useMagnet";

gsap.registerPlugin(ScrollTrigger);

/**
 * Page-wide motion for the home page: Lenis smooth scrolling (driven by the
 * GSAP ticker so ScrollTrigger stays in sync) and magnetic `[data-magnet]`
 * buttons (see useMagnet). Everything is skipped when the user prefers reduced motion.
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

    useMagnet(reduced);

    return useCallback((id: string) => {
        const el = document.getElementById(id);
        if (!el) return;
        scrollToY(el.getBoundingClientRect().top + window.scrollY - 40);
    }, []);
}
