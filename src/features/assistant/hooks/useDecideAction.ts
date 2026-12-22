import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";
import { decideAction } from "../services";
import { SessionDetail } from "../types";
import { withTurn } from "../utils/cache";
import { agentErrorCode } from "../utils/errors";
import { useAssistantKeys } from "./keys";

type DecideVars = { sessionId: string; actionId: string; approve: boolean };

/**
 * Approve or reject the change the assistant is waiting on (FD-012, FD-026).
 * Like sending, the conversation's id travels in the variables and each conversation has its
 * own key, so `isDeciding` survives leaving the conversation and coming back.
 */
export default function useDecideAction(sessionId: string) {
    const { keys } = useAssistantKeys();
    const queryClient = useQueryClient();
    const mutationKey = keys.decide(sessionId);

    const mutation = useMutation({
        mutationKey,
        mutationFn: ({ sessionId, actionId, approve }: DecideVars) => decideAction(sessionId, actionId, approve),
        onSuccess: async (reply, { sessionId }) => {
            await queryClient.cancelQueries({ queryKey: keys.session(sessionId) });
            // The reply may carry the next pending action (one removal per action), or none.
            queryClient.setQueryData<SessionDetail>(keys.session(sessionId), (d) =>
                withTurn(d, [{ role: "assistant", content: reply.reply }], reply.pendingAction ?? null),
            );
            queryClient.invalidateQueries({ queryKey: keys.sessions });
            queryClient.invalidateQueries({ queryKey: ["shopping-list"] });
        },
        onError: (err, { sessionId }) => {
            // Expired, or cancelled by a newer message: get the conversation as the server sees it.
            if (agentErrorCode(err) === "ACTION_NOT_FOUND") {
                queryClient.invalidateQueries({ queryKey: keys.session(sessionId) });
            }
        },
    });

    const deciding = useMutationState({
        filters: { mutationKey, status: "pending", exact: true },
        select: (m) => m.state.variables as DecideVars,
    });

    return {
        /** `opts` run only while the caller is mounted: onSuccess records the decision note (FD-028), onError shows a toast (FD-029). */
        decide: (actionId: string, approve: boolean, opts?: { onSuccess?: () => void; onError?: (err: unknown) => void }) => {
            if (deciding.length > 0) return;
            mutation.mutate({ sessionId, actionId, approve }, opts);
        },
        isDeciding: deciding.length > 0,
        /** Which button shows the spinner: true for Approve, false for Reject. */
        decidingApprove: deciding[0]?.approve,
        error: mutation.error,
        reset: mutation.reset,
    };
}
