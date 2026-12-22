import { describe, expect, it } from "vitest";
import { MAX_MESSAGE_LENGTH } from "../constants";
import { canSend, cleanMessage } from "./message";

describe("cleanMessage", () => {
    it("turns CRLF and CR into LF, keeps at most one blank line, and trims", () => {
        expect(cleanMessage("a\r\nb\rc")).toBe("a\nb\nc");
        expect(cleanMessage("a\n\n\n\nb")).toBe("a\n\nb");
        expect(cleanMessage("  \n hi \t\n ")).toBe("hi");
    });

    it("keeps tabs inside the text", () => {
        expect(cleanMessage("a\tb")).toBe("a\tb");
    });

    it("removes control characters, ZWSP, word joiner, BOM and bidi overrides and isolates", () => {
        expect(cleanMessage("a\u0000b\u0007c\u007Fd")).toBe("abcd");
        expect(cleanMessage("\uFEFFmilk\u200B\u2060")).toBe("milk");
        expect(cleanMessage("x\u202Ey\u2066z\u2069")).toBe("xyz");
    });

    it("keeps ZWJ (emoji), ZWNJ and LRM/RLM, which Arabic text needs", () => {
        const chef = "\u{1F468}\u200D\u{1F373}";
        expect(cleanMessage(chef)).toBe(chef);
        expect(cleanMessage("می\u200Cخواهم")).toBe("می\u200Cخواهم");
        expect(cleanMessage("\u200Fكشري\u200E")).toBe("\u200Fكشري\u200E");
    });
});

describe("canSend", () => {
    it("is false for nothing, whitespace or invisible characters only", () => {
        expect(canSend("")).toBe(false);
        expect(canSend("  \n\t ")).toBe(false);
        expect(canSend("\u200B\uFEFF")).toBe(false);
    });

    it("is true from 1 to MAX_MESSAGE_LENGTH characters and false past it", () => {
        expect(canSend("a")).toBe(true);
        expect(canSend("a".repeat(MAX_MESSAGE_LENGTH))).toBe(true);
        expect(canSend("a".repeat(MAX_MESSAGE_LENGTH + 1))).toBe(false);
    });

    it("counts the cleaned text, like the server", () => {
        expect(canSend(`${"a".repeat(MAX_MESSAGE_LENGTH)}\u200B`)).toBe(true);
        expect(canSend(`  ${"a".repeat(MAX_MESSAGE_LENGTH)}  `)).toBe(true);
    });
});
