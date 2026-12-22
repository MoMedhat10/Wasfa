import { describe, expect, it } from "vitest";
import { safeNext } from "./next";

describe("safeNext", () => {
    it("lets in-app paths through, with their query", () => {
        expect(safeNext("/assistant")).toBe("/assistant");
        expect(safeNext("/assistant/abc?x=1")).toBe("/assistant/abc?x=1");
    });

    it("refuses empty values", () => {
        expect(safeNext(null)).toBeNull();
        expect(safeNext(undefined)).toBeNull();
        expect(safeNext("")).toBeNull();
    });

    it("refuses anything that could leave the site", () => {
        expect(safeNext("//evil.com")).toBeNull();
        expect(safeNext("/\\evil.com")).toBeNull();
        expect(safeNext("https://evil.com")).toBeNull();
        expect(safeNext("javascript:alert(1)")).toBeNull();
        expect(safeNext("assistant")).toBeNull();
    });
});
