import { describe, expect, it } from "vitest";
import { isWidgetRoute } from "./widgetRoutes";

describe("isWidgetRoute", () => {
    it.each(["/", "/recipe/abc", "/search", "/favorites", "/shopping-list", "/profile", "/plans"])("shows on %s", (path) => {
        expect(isWidgetRoute(path)).toBe(true);
    });

    it.each(["/assistant", "/assistant/1", "/login", "/register", "/banned", "/admin/users", "/upgrade", "/success", "/cancel", "/nope", "/recipe"])(
        "hides on %s",
        (path) => {
            expect(isWidgetRoute(path)).toBe(false);
        },
    );
});
