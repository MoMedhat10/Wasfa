import { describe, expect, it } from "vitest";
import { InfiniteData } from "@tanstack/react-query";
import { TITLE_LENGTH } from "../constants";
import { AgentReply, PendingAction, SessionDetail, SessionPage, SessionView } from "../types";
import { removeFromPages, renameInPages, seedSession, titleFrom, withTurn } from "./cache";

const now = new Date("2026-12-21T10:00:00.000Z");
const action: PendingAction = { id: "a1", summary: "Remove **milk**?", expiresAt: "2026-12-21T10:10:00.000Z" };

const detail = (over: Partial<SessionDetail> = {}): SessionDetail => ({
    id: "s1",
    title: "Koshari",
    createdAt: "2026-12-20T09:00:00.000Z",
    lastMessageAt: "2026-12-20T09:00:00.000Z",
    messages: [{ role: "user", content: "hi" }, { role: "assistant", content: "Hello!" }],
    pendingAction: null,
    ...over,
});

const view = (id: string, title = id): SessionView => ({ id, title, createdAt: "x", lastMessageAt: "x" });

const pages = (): InfiniteData<SessionPage> => ({
    pageParams: [1, 2],
    pages: [
        { sessions: [view("a"), view("b")], total: 3, page: 1, limit: 2, totalPages: 2 },
        { sessions: [view("c")], total: 3, page: 2, limit: 2, totalPages: 2 },
    ],
});

describe("withTurn", () => {
    it("adds the messages in order and sets lastMessageAt", () => {
        const next = withTurn(detail(), [{ role: "user", content: "q" }, { role: "assistant", content: "a" }], null, now);
        expect(next?.messages.map((m) => m.content)).toEqual(["hi", "Hello!", "q", "a"]);
        expect(next?.lastMessageAt).toBe(now.toISOString());
    });

    it("replaces the pending action, and clears it with null", () => {
        expect(withTurn(detail(), [], action, now)?.pendingAction).toEqual(action);
        expect(withTurn(detail({ pendingAction: action }), [], null, now)?.pendingAction).toBeNull();
    });

    it("leaves undefined as undefined and doesn't change its input", () => {
        expect(withTurn(undefined, [{ role: "user", content: "q" }], null, now)).toBeUndefined();
        const before = detail();
        const copy = structuredClone(before);
        withTurn(before, [{ role: "user", content: "q" }], action, now);
        expect(before).toEqual(copy);
    });
});

describe("seedSession", () => {
    const reply: AgentReply = { reply: "Try **Koshari**.", sessionId: "s9" };

    it("holds the user's message then the reply, dated now", () => {
        expect(seedSession("s9", "lentil ideas", reply, now)).toEqual({
            id: "s9",
            title: "lentil ideas",
            createdAt: now.toISOString(),
            lastMessageAt: now.toISOString(),
            messages: [{ role: "user", content: "lentil ideas" }, { role: "assistant", content: "Try **Koshari**." }],
            pendingAction: null,
        });
    });

    it("keeps the reply's pending action", () => {
        expect(seedSession("s9", "remove milk", { ...reply, pendingAction: action }, now).pendingAction).toEqual(action);
    });
});

describe("titleFrom", () => {
    it("collapses whitespace and newlines into one line", () => {
        expect(titleFrom("  quick\n\n dinner\tideas ")).toBe("quick dinner ideas");
    });

    it("keeps a title of exactly TITLE_LENGTH characters", () => {
        const text = "a".repeat(TITLE_LENGTH);
        expect(titleFrom(text)).toBe(text);
    });

    it("cuts a longer one to TITLE_LENGTH - 1 characters plus an ellipsis", () => {
        expect(titleFrom("a".repeat(TITLE_LENGTH + 1))).toBe(`${"a".repeat(TITLE_LENGTH - 1)}…`);
    });

    it("trims a space left at the cut, like the backend", () => {
        const text = `${"a".repeat(TITLE_LENGTH - 2)} bbbb`;
        expect(titleFrom(text)).toBe(`${"a".repeat(TITLE_LENGTH - 2)}…`);
    });

    it('becomes "New conversation" when empty', () => {
        expect(titleFrom("")).toBe("New conversation");
        expect(titleFrom(" \n ")).toBe("New conversation");
    });
});

describe("renameInPages", () => {
    it("renames the conversation on whichever page it's on and leaves the rest alone", () => {
        const next = renameInPages(pages(), "c", "Dinner");
        expect(next?.pages[1].sessions[0].title).toBe("Dinner");
        expect(next?.pages[0]).toEqual(pages().pages[0]);
    });

    it("can be rolled back by putting the saved data back", () => {
        const saved = pages();
        const renamed = renameInPages(saved, "a", "New");
        expect(renamed?.pages[0].sessions[0].title).toBe("New");
        expect(renameInPages(renamed, "a", saved.pages[0].sessions[0].title)).toEqual(pages());
    });

    it("leaves undefined as undefined", () => {
        expect(renameInPages(undefined, "a", "x")).toBeUndefined();
    });
});

describe("removeFromPages", () => {
    it("removes the conversation and lowers total on every page", () => {
        const next = removeFromPages(pages(), "b");
        expect(next?.pages.map((p) => p.sessions.map((s) => s.id))).toEqual([["a"], ["c"]]);
        expect(next?.pages.map((p) => p.total)).toEqual([2, 2]);
    });

    it("changes nothing for an id that isn't loaded", () => {
        const before = pages();
        expect(removeFromPages(before, "zzz")).toBe(before);
    });

    it("leaves undefined as undefined", () => {
        expect(removeFromPages(undefined, "a")).toBeUndefined();
    });
});
