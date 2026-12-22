import { InfiniteData } from "@tanstack/react-query";
import { TITLE_LENGTH } from "../constants";
import { AgentReply, ChatMessage, PendingAction, SessionDetail, SessionPage } from "../types";

// Pure functions that compute the next cached value (FD-009, FD-012). The hooks only wire them in.

/** The conversation with these messages added and its pending action replaced; undefined stays undefined. */
export const withTurn = (
    d: SessionDetail | undefined,
    messages: ChatMessage[],
    pendingAction: PendingAction | null,
    now: Date = new Date(),
): SessionDetail | undefined =>
    d && { ...d, messages: [...d.messages, ...messages], pendingAction, lastMessageAt: now.toISOString() };

/** The backend's titleFrom (memory/types.ts, D-039): one line, cut to TITLE_LENGTH with "…". Keep in step. */
export const titleFrom = (message: string) => {
    const text = message.replace(/\s+/g, " ").trim() || "New conversation";
    return text.length > TITLE_LENGTH ? `${text.slice(0, TITLE_LENGTH - 1).trimEnd()}…` : text;
};

/** The cache entry for a conversation the server just created, so opening it needs no request. */
export const seedSession = (id: string, message: string, reply: AgentReply, now: Date): SessionDetail => ({
    id,
    title: titleFrom(message),
    createdAt: now.toISOString(),
    lastMessageAt: now.toISOString(),
    messages: [
        { role: "user", content: message },
        { role: "assistant", content: reply.reply },
    ],
    pendingAction: reply.pendingAction ?? null,
});

type SessionPages = InfiniteData<SessionPage> | undefined;

/** Every loaded page with that conversation's title changed. */
export const renameInPages = (d: SessionPages, id: string, title: string): SessionPages =>
    d && {
        ...d,
        pages: d.pages.map((page) => ({
            ...page,
            sessions: page.sessions.map((s) => (s.id === id ? { ...s, title } : s)),
        })),
    };

/** Every loaded page without that conversation; `total` goes down by one if it was there. */
export const removeFromPages = (d: SessionPages, id: string): SessionPages => {
    if (!d) return d;
    const found = d.pages.some((page) => page.sessions.some((s) => s.id === id));
    if (!found) return d;
    return {
        ...d,
        pages: d.pages.map((page) => ({
            ...page,
            sessions: page.sessions.filter((s) => s.id !== id),
            total: Math.max(0, page.total - 1),
        })),
    };
};
