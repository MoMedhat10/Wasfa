// Runs before every test file, in both environments (FD-049). Node files (the default) skip
// the browser part; files that start with `// @vitest-environment jsdom` get it.
import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";

if (typeof window !== "undefined") {
    const { cleanup } = await import("@testing-library/react");
    const { installMatchMedia, setReducedMotion, setWideScreen } = await import("./media");

    installMatchMedia();
    // jsdom has no layout, so scrolling does nothing; tests can assert on the calls.
    Element.prototype.scrollTo = vi.fn();

    afterEach(() => {
        cleanup();
        sessionStorage.clear();
        localStorage.clear();
        setReducedMotion(false);
        setWideScreen(false);
    });
}
