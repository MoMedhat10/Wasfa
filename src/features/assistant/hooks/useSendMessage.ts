import { useState } from "react";
import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";
import { sendMessage } from "../services";
import { ChatMessage, SessionDetail } from "../types";
import { seedSession, withTurn } from "../utils/cache";
import { agentLimitOf, isSessionNotFound } from "../utils/errors";
import { canSend, cleanMessage } from "../utils/message";
import { useAssistantKeys } from "./keys";

type SendVars = { message: string; sessionId?: string };

interface Options {
    /** The conversation this composer belongs to; undefined for a new chat. */
    sessionId?: string;
    /** Called once a new chat has an id and its cache is seeded. The caller decides whether to follow it (FD-016). */
    onSessionCreated?: (id: string) => void;
}

/**
 * Sends a message and writes the reply into the cache (FD-009, FD-010, FD-016).
 * The conversation's id travels in the mutation's variables, and the cache writes live in the
 * mutation's own callbacks, so a reply that arrives after the user switched chats still lands
 * in the conversation it belongs to.
 */
export default function useSendMessage({ sessionId, onSessionCreated }: Options = {}) {
    const { keys } = useAssistantKeys();
    const queryClient = useQueryClient();
    const [unsaved, setUnsaved] = useState<ChatMessage[]>([]);
    const mutationKey = keys.send(sessionId);

    const mutation = useMutation({
        mutationKey,
        mutationFn: ({ message, sessionId }: SendVars) => sendMessage(message, sessionId),
        // Runs even if this component unmounted meanwhile: the cache is still written.
        onSuccess: async (reply, { message, sessionId }) => {
            const turn: ChatMessage[] = [
                { role: "user", content: message },
                { role: "assistant", content: reply.reply },
            ];
            if (sessionId) {
                await queryClient.cancelQueries({ queryKey: keys.session(sessionId) });
                // A new message cancels an older pending action, so it's replaced even when the reply has none.
                queryClient.setQueryData<SessionDetail>(keys.session(sessionId), (d) =>
                    withTurn(d, turn, reply.pendingAction ?? null),
                );
            } else if (reply.sessionId) {
                queryClient.setQueryData(keys.session(reply.sessionId), seedSession(reply.sessionId, message, reply, new Date()));
                onSessionCreated?.(reply.sessionId);
            } else {
                // The backend answered but couldn't save the new conversation (D-032).
                setUnsaved((prev) => [...prev, ...turn]);
            }
            if (reply.quota) queryClient.setQueryData(keys.quota, reply.quota);
            queryClient.invalidateQueries({ queryKey: keys.sessions });
            // The assistant may have changed the shopping list (prefix of the shopping feature's key).
            queryClient.invalidateQueries({ queryKey: ["shopping-list"] });
        },
        onError: (err, { sessionId }) => {
            const quota = agentLimitOf(err);
            if (quota) queryClient.setQueryData(keys.quota, quota);
            // Some failures are refunded and some aren't, so ask the server (FD-034).
            else queryClient.invalidateQueries({ queryKey: keys.quota });
            if (sessionId && isSessionNotFound(err)) {
                queryClient.removeQueries({ queryKey: keys.session(sessionId) });
                queryClient.invalidateQueries({ queryKey: keys.sessions });
            }
        },
    });

    // Sends still waiting for this conversation, including ones started before a remount.
    const pendingSends = useMutationState({
        filters: { mutationKey, status: "pending", exact: true },
        select: (m) => (m.state.variables as SendVars).message,
    });
    const isSending = pendingSends.length > 0;

    return {
        /** Sends the cleaned text. Ignored while a reply is on the way or when there's nothing to send. */
        send: (text: string) => {
            if (isSending || !canSend(text)) return;
            mutation.mutate({ message: cleanMessage(text), sessionId });
        },
        /** The user's message while its reply is on the way: shown as a bubble with a "thinking" indicator. */
        pending: pendingSends[0] as string | undefined,
        isSending,
        /** After an error: the text to put back in the composer. */
        failedText: mutation.isError ? mutation.variables?.message : undefined,
        error: mutation.error,
        /** Messages of a new conversation the backend couldn't save; shown until the user leaves. */
        unsaved,
        reset: mutation.reset,
    };
}
