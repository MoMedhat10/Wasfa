import { RefObject, useCallback, useLayoutEffect } from "react";
import gsap from "gsap";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { useSceneControls } from "../context/AuthSceneContext";

/**
 * Staggers every `[data-in]` element inside `containerRef` into view whenever
 * `key` changes (i.e. on each new screen/step).
 */
export function useStaggerIn(containerRef: RefObject<HTMLElement | null>, key: string) {
    const reduced = useReducedMotion();

    useLayoutEffect(() => {
        const root = containerRef.current;
        if (!root) return;
        const els = root.querySelectorAll<HTMLElement>("[data-in]");
        if (!els.length) return;
        if (reduced) {
            gsap.set(els, { autoAlpha: 1, y: 0 });
            return;
        }
        const tween = gsap.fromTo(
            els,
            { autoAlpha: 0, y: 16 },
            { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power3.out", clearProps: "transform" },
        );
        return () => {
            tween.kill();
        };
    }, [containerRef, key, reduced]);
}

/**
 * Returns a function that shakes the `[data-fields]` block inside `containerRef`
 * and rattles the bowl. Use on invalid submits.
 */
export function useShake(containerRef: RefObject<HTMLElement | null>) {
    const reduced = useReducedMotion();
    const { shake } = useSceneControls();

    return useCallback(() => {
        const fields = containerRef.current?.querySelector<HTMLElement>("[data-fields]");
        if (fields && !reduced) {
            gsap.fromTo(
                fields,
                { x: 0 },
                { keyframes: { x: [-10, 10, -7, 7, -3, 0] }, duration: 0.45, ease: "power1.out" },
            );
        }
        shake();
    }, [containerRef, reduced, shake]);
}
