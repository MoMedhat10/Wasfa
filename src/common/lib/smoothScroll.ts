import type Lenis from "lenis";

/**
 * The page's Lenis instance, when one is running (only the home page uses it).
 * Anything that scrolls programmatically should go through here so it doesn't
 * fight Lenis.
 */
let current: Lenis | null = null;

export function registerLenis(lenis: Lenis | null) {
    current = lenis;
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToY(y: number, duration = 1.4) {
    if (current) current.scrollTo(y, { duration });
    else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function scrollToTop() {
    scrollToY(0, 1.6);
}

/** Freeze page scrolling (e.g. under an open menu). Lenis ignores `overflow: hidden`, so stop it too. */
export function lockScroll(locked: boolean) {
    if (locked) current?.stop();
    else current?.start();
    document.documentElement.style.overflow = locked ? "hidden" : "";
}
