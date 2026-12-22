import { describe, expect, it } from "vitest";
import { ChatMessage, PendingAction } from "../types";
import { Decision, expiryLabel, interleave, isConfirmEcho, threadItems } from "./pending";

const summary = "Remove **2 cups milk** from your shopping list?";
const assistant = (content: string): ChatMessage => ({ role: "assistant", content });
const user = (content: string): ChatMessage => ({ role: "user", content });
const decision = (afterIndex: number, over: Partial<Decision> = {}): Decision => ({
    actionId: `a${afterIndex}`,
    approve: true,
    summary,
    afterIndex,
    ...over,
});

describe("isConfirmEcho", () => {
    it("is true for the backend's paused reply with the same summary", () => {
        expect(isConfirmEcho(assistant(`Please confirm: ${summary}`), summary)).toBe(true);
        expect(isConfirmEcho(assistant(`Please confirm: ${summary}\n`), summary)).toBe(true);
    });

    it("is false for anything else", () => {
        expect(isConfirmEcho(assistant("Sure, I'll ask the app to remove the milk."), summary)).toBe(false);
        expect(isConfirmEcho(assistant(`Please  confirm: ${summary}`), summary)).toBe(false);
        expect(isConfirmEcho(assistant("Please confirm: Remove **eggs** from your shopping list?"), summary)).toBe(false);
        expect(isConfirmEcho(user(`Please confirm: ${summary}`), summary)).toBe(false);
        expect(isConfirmEcho(assistant(""), summary)).toBe(false);
        expect(isConfirmEcho(undefined, summary)).toBe(false);
        expect(isConfirmEcho(assistant("Please confirm: "), "")).toBe(false);
    });
});

describe("expiryLabel", () => {
    const now = Date.parse("2026-12-21T10:00:00.000Z");
    const at = (ms: number) => new Date(now + ms).toISOString();

    it("counts whole minutes down", () => {
        expect(expiryLabel(at(9.5 * 60_000), now)).toBe("Expires in 9 min");
        expect(expiryLabel(at(61_000), now)).toBe("Expires in 1 min");
    });

    it("says under a minute for the last minute", () => {
        expect(expiryLabel(at(30_000), now)).toBe("Expires in under a minute");
    });

    it("is null once expired, or for a bad date", () => {
        expect(expiryLabel(at(0), now)).toBeNull();
        expect(expiryLabel(at(-5_000), now)).toBeNull();
        expect(expiryLabel("not a date", now)).toBeNull();
    });
});

describe("interleave", () => {
    const messages = [user("a"), assistant("b"), user("c"), assistant("d")];
    const shape = (items: ReturnType<typeof interleave>) =>
        items.map((item) => (item.type === "message" ? item.message.content : `note:${item.decision.actionId}`));

    it("returns only the messages, in order, without decisions", () => {
        expect(shape(interleave(messages, []))).toEqual(["a", "b", "c", "d"]);
    });

    it("puts a note after the message it followed", () => {
        expect(shape(interleave(messages, [decision(2)]))).toEqual(["a", "b", "note:a2", "c", "d"]);
    });

    it("keeps several notes in order", () => {
        expect(shape(interleave(messages, [decision(2), decision(2, { actionId: "x" }), decision(4)]))).toEqual([
            "a", "b", "note:a2", "note:x", "c", "d", "note:a4",
        ]);
    });

    it("puts a note past the end at the end", () => {
        expect(shape(interleave(messages, [decision(10)]))).toEqual(["a", "b", "c", "d", "note:a10"]);
    });
});

describe("threadItems", () => {
    const action: PendingAction = { id: "a1", summary, expiresAt: "2026-12-21T10:10:00.000Z" };
    const echo = assistant(`Please confirm: ${summary}`);
    const contents = (items: ReturnType<typeof threadItems>) =>
        items.map((item) => (item.type === "message" ? item.message.content : "note"));

    it("hides the last message while it only repeats the open card", () => {
        expect(contents(threadItems([user("remove milk"), echo], [], action))).toEqual(["remove milk"]);
    });

    it("keeps an echo in the history when no card is open and no note follows it", () => {
        expect(contents(threadItems([user("remove milk"), echo, assistant("Removed.")], [], null))).toEqual([
            "remove milk",
            echo.content,
            "Removed.",
        ]);
    });

    it("lets the decision note replace the echo it answered", () => {
        const items = threadItems([user("remove milk"), echo, assistant("Removed.")], [decision(2)], null);
        expect(contents(items)).toEqual(["remove milk", "note", "Removed."]);
    });

    it("never hides the model's own words", () => {
        const own = assistant("I'll need your OK to remove the milk.");
        expect(contents(threadItems([user("remove milk"), own], [], action))).toEqual(["remove milk", own.content]);
    });
});
