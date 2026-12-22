import { describe, expect, it } from "vitest";
import { linkTarget } from "./links";

const origin = "https://wasfa.app";

describe("linkTarget", () => {
    it("opens app paths with the router", () => {
        expect(linkTarget("/recipe/abc", origin)).toEqual({ kind: "internal", to: "/recipe/abc" });
    });

    it("treats a full URL on this site as an app path, keeping its query and hash", () => {
        expect(linkTarget("https://wasfa.app/recipe/1?tab=steps#top", origin)).toEqual({
            kind: "internal",
            to: "/recipe/1?tab=steps#top",
        });
    });

    it("opens other sites and email links outside the app", () => {
        expect(linkTarget("https://example.com/x", origin)).toEqual({ kind: "external", href: "https://example.com/x" });
        expect(linkTarget("http://example.com", origin)).toEqual({ kind: "external", href: "http://example.com/" });
        expect(linkTarget("mailto:chef@example.com", origin)).toEqual({ kind: "external", href: "mailto:chef@example.com" });
    });

    it("refuses anything else", () => {
        for (const href of ["//evil.com", "/\\evil.com", "javascript:alert(1)", "data:text/html,<b>x</b>", "", undefined, "not a url", "recipe/1"]) {
            expect(linkTarget(href, origin)).toEqual({ kind: "text" });
        }
    });
});
