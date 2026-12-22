// The /api/agent contract (Wasfa-backend/src/modules/agent), written by hand (FD-005).
// Dates are ISO strings. The `success: true` the backend sends is left out: nothing reads it.

/** A conversation in the sidebar (GET /agent/sessions, PATCH /agent/sessions/:id). */
export interface SessionView {
    id: string;
    /** The first message, cut to 60 characters, until the user renames it. */
    title: string;
    createdAt: string;
    /** Set when a turn is saved; the list is sorted by it, newest first. Renaming doesn't change it. */
    lastMessageAt: string;
}

/** One bubble in the thread. The assistant's `content` is Markdown. */
export interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

/** A change waiting for the user's approval. Expires after 10 minutes; a new message cancels it. */
export interface PendingAction {
    /** Sent back to POST /agent/sessions/:id/actions/:actionId. */
    id: string;
    /** What the user is asked to approve, written by the server from real data (Markdown). */
    summary: string;
    expiresAt: string;
}

/** Today's messages (GET /agent/quota, and with each new message). Same shape as the search quota. */
export interface MessageQuota {
    plan: "FREE" | "BASIC" | "PRO" | "ADMIN";
    /** null: no limit (admins). */
    limit: number | null;
    used: number;
    remaining: number | null;
    /** When the count goes back to zero: midnight in Cairo. */
    resetAt: string;
}

/** POST /agent and POST /agent/sessions/:id/actions/:actionId. */
export interface AgentReply {
    reply: string;
    /** Missing only when saving a new conversation failed. */
    sessionId?: string;
    /** Only for new messages; approving or rejecting doesn't count. */
    quota?: MessageQuota;
    pendingAction?: PendingAction;
}

/** GET /agent/sessions/:id: user and assistant messages only, oldest first. */
export interface SessionDetail extends SessionView {
    messages: ChatMessage[];
    /** Null when there is none or it has expired. */
    pendingAction: PendingAction | null;
}

/** GET /agent/sessions?page&limit. */
export interface SessionPage {
    sessions: SessionView[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

/** The `code` the agent's error responses carry. */
export type AgentErrorCode = "CONVERSATION_BUSY" | "DUPLICATE_MESSAGE" | "AGENT_LIMIT" | "ACTION_NOT_FOUND";
