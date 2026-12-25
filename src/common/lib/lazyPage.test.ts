// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPage } from "./lazyPage";

const gone = () => Promise.reject(new TypeError("Failed to fetch dynamically imported module"));
const settled = (p: Promise<unknown>) => Promise.race([p.then(() => "loaded", () => "failed"), new Promise((r) => setTimeout(r, 20, "waiting"))]);

afterEach(() => vi.restoreAllMocks());

describe("loadPage", () => {
    it("passes the page through", async () => {
        const reload = vi.fn();
        await expect(loadPage(async () => "page", reload)).resolves.toBe("page");
        expect(reload).not.toHaveBeenCalled();
    });

    it("reloads once when the file is gone, then gives up", async () => {
        const reload = vi.fn();
        expect(await settled(loadPage(gone, reload))).toBe("waiting");
        expect(reload).toHaveBeenCalledOnce();
        // After the reload the same page fails again.
        expect(await settled(loadPage(gone, reload))).toBe("failed");
        expect(reload).toHaveBeenCalledOnce();
    });

    it("can reload again after a page has loaded", async () => {
        const reload = vi.fn();
        await settled(loadPage(gone, reload));
        await loadPage(async () => "page", reload);
        await settled(loadPage(gone, reload));
        expect(reload).toHaveBeenCalledTimes(2);
    });

    it("doesn't reload offline", async () => {
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
        const reload = vi.fn();
        expect(await settled(loadPage(gone, reload))).toBe("failed");
        expect(reload).not.toHaveBeenCalled();
    });

    it("doesn't reload when it couldn't remember doing so", async () => {
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        const reload = vi.fn();
        expect(await settled(loadPage(gone, reload))).toBe("failed");
        expect(reload).not.toHaveBeenCalled();
    });
});
