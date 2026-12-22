import { describe, expect, it } from "vitest";
import { axiosError, networkError } from "@/test/axios";
import { agentErrorText } from "./errorText";

const quota = { plan: "FREE", limit: 20, used: 20, remaining: 0, resetAt: "2026-12-21T22:00:00.000Z" };

describe("agentErrorText", () => {
    it("leaves the daily limit to the limit panel", () => {
        expect(agentErrorText(axiosError(429, { code: "AGENT_LIMIT", quota }), "send")).toBeNull();
    });

    it("explains a network failure, with a retry", () => {
        expect(agentErrorText(networkError(), "send")).toEqual({
            text: "We couldn’t reach Wasfa. Check your connection and try again.",
            tone: "danger",
            retry: true,
        });
    });

    it("asks to wait while the previous message is answered", () => {
        expect(agentErrorText(axiosError(409, { code: "CONVERSATION_BUSY" }), "send")).toEqual({
            text: "Still answering your previous message. Try again in a moment.",
            tone: "warning",
            retry: true,
        });
    });

    it("explains a duplicate, without a retry", () => {
        expect(agentErrorText(axiosError(409, { code: "DUPLICATE_MESSAGE" }), "send")).toEqual({
            text: "You just sent that. Wait for the reply, or change your message.",
            tone: "warning",
            retry: false,
        });
    });

    it("says an approval request is gone", () => {
        expect(agentErrorText(axiosError(404, { code: "ACTION_NOT_FOUND" }), "decide")).toEqual({
            text: "This request is no longer waiting.",
            tone: "warning",
            retry: false,
        });
    });

    it("says a conversation is gone", () => {
        expect(agentErrorText(axiosError(404, { message: "Conversation not found" }), "send")).toEqual({
            text: "This conversation no longer exists.",
            tone: "warning",
            retry: false,
        });
    });

    it("passes on the server's validation message", () => {
        expect(agentErrorText(axiosError(400, { message: "message cannot exceed 1000 characters" }), "send")).toEqual({
            text: "Message cannot exceed 1000 characters",
            tone: "danger",
            retry: false,
        });
    });

    it("words a server failure by context, never promising the message wasn't counted", () => {
        const send = agentErrorText(axiosError(502), "send");
        expect(send).toEqual({ text: "The assistant couldn’t answer just now. Please try again.", tone: "danger", retry: true });
        expect(agentErrorText(axiosError(500), "load")?.text).toBe("Couldn’t load this conversation.");
        expect(agentErrorText(new Error("boom"), "decide")?.text).toBe("The assistant couldn’t answer just now. Please try again.");
        expect(send?.text).not.toMatch(/count/i);
    });
});
