import { ChatMessage, PendingAction } from "../types";

/** The backend's confirmReply (core/loop.ts): the reply when the model paused without writing anything. Keep in step. */
const confirmReply = (summary: string) => `Please confirm: ${summary}`;

/** True when an assistant message only repeats the approval card's summary (FD-025). */
export const isConfirmEcho = (message: ChatMessage | undefined, summary: string) =>
    message?.role === "assistant" && !!summary && message.content.trim() === confirmReply(summary);

/** "Expires in 9 min", "Expires in under a minute", or null once expired (FD-027). */
export function expiryLabel(expiresAt: string, now: number): string | null {
    const ms = Date.parse(expiresAt) - now;
    if (!(ms > 0)) return null;
    return ms < 60_000 ? "Expires in under a minute" : `Expires in ${Math.floor(ms / 60_000)} min`;
}

/** An approve/reject the user made in this visit (FD-028). Not stored: the server keeps only the follow-up reply. */
export interface Decision {
    actionId: string;
    approve: boolean;
    summary: string;
    /** How many messages the conversation had when the user decided: the note goes after them. */
    afterIndex: number;
}

export type ThreadItem =
    | { type: "message"; message: ChatMessage; index: number }
    | { type: "decision"; decision: Decision };

/** The messages with each decision note after the message it followed; an afterIndex past the end puts it at the end. */
export function interleave(messages: ChatMessage[], decisions: Decision[]): ThreadItem[] {
    const items: ThreadItem[] = [];
    const notesAt = (i: number) =>
        decisions.filter((d) => Math.min(d.afterIndex, messages.length) === i).forEach((decision) => items.push({ type: "decision", decision }));

    notesAt(0);
    messages.forEach((message, index) => {
        items.push({ type: "message", message, index });
        notesAt(index + 1);
    });
    return items;
}

/**
 * What the thread shows: messages and decision notes, without "Please confirm: …" bubbles that only repeat
 * the open card (the last message), or a decision note right after them.
 */
export function threadItems(messages: ChatMessage[], decisions: Decision[], pendingAction: PendingAction | null): ThreadItem[] {
    const hidden = new Set<number>();
    const last = messages.length - 1;
    if (pendingAction && isConfirmEcho(messages[last], pendingAction.summary)) hidden.add(last);
    for (const d of decisions) {
        if (isConfirmEcho(messages[d.afterIndex - 1], d.summary)) hidden.add(d.afterIndex - 1);
    }
    return interleave(messages, decisions).filter((item) => item.type !== "message" || !hidden.has(item.index));
}
