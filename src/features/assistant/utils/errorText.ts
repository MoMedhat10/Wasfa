import { AxiosError } from "axios";
import { apiMessage, apiStatus } from "@/features/auth/utils/apiError";
import { agentErrorCode, agentLimitOf, isSessionNotFound } from "./errors";

/** Where the error happened: sending a message, approving or rejecting, or loading a conversation. */
export type ErrorContext = "send" | "decide" | "load";

export interface ErrorText {
    text: string;
    tone: "danger" | "warning";
    /** Whether trying the same thing again can help. */
    retry: boolean;
}

/**
 * Every error message the assistant shows, in one place (FD-034). A 429 for the daily limit returns
 * null: the limit panel takes over. Never promises a message "wasn't counted": the backend refunds
 * only some failures, and the meter refetches the real count.
 */
export function agentErrorText(err: unknown, context: ErrorContext): ErrorText | null {
    if (agentLimitOf(err)) return null;
    if (err instanceof AxiosError && !err.response) {
        return { text: "We couldn’t reach Wasfa. Check your connection and try again.", tone: "danger", retry: true };
    }

    switch (agentErrorCode(err)) {
        case "CONVERSATION_BUSY":
            return { text: "Still answering your previous message. Try again in a moment.", tone: "warning", retry: true };
        case "DUPLICATE_MESSAGE":
            return { text: "You just sent that. Wait for the reply, or change your message.", tone: "warning", retry: false };
        case "ACTION_NOT_FOUND":
            return { text: "This request is no longer waiting.", tone: "warning", retry: false };
    }

    if (isSessionNotFound(err)) return { text: "This conversation no longer exists.", tone: "warning", retry: false };
    if (apiStatus(err) === 400) return { text: apiMessage(err), tone: "danger", retry: false };
    if (context === "load") return { text: "Couldn’t load this conversation.", tone: "danger", retry: true };
    return { text: "The assistant couldn’t answer just now. Please try again.", tone: "danger", retry: true };
}
