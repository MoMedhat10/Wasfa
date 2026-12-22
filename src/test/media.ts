import { vi } from "vitest";

// jsdom has no window.matchMedia (FD-049). This stub answers every query with "no match",
// except prefers-reduced-motion, which a test can switch on with setReducedMotion(true),
// and min-width queries, which match after setWideScreen(true).

let reducedMotion = false;
let wideScreen = false;

/** Make `(prefers-reduced-motion: reduce)` match until the end of the test. */
export const setReducedMotion = (on: boolean) => {
    reducedMotion = on;
};

/** Make every `(min-width: …)` query match until the end of the test (a desktop-sized window). */
export const setWideScreen = (on: boolean) => {
    wideScreen = on;
};

export function installMatchMedia() {
    window.matchMedia = vi.fn((query: string) => ({
        matches: (reducedMotion && query.includes("prefers-reduced-motion")) || (wideScreen && query.includes("min-width")),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
    })) as unknown as typeof window.matchMedia;
}
