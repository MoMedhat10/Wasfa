import { useMutationState } from "@tanstack/react-query";
import { useAssistantKeys } from "./keys";

/** True while a message or a decision is on its way in this conversation (FD-016, FD-026), even if it isn't open. */
export default function useIsSessionBusy(sessionId: string) {
    const { keys } = useAssistantKeys();
    const sending = useMutationState({ filters: { mutationKey: keys.send(sessionId), status: "pending", exact: true } });
    const deciding = useMutationState({ filters: { mutationKey: keys.decide(sessionId), status: "pending", exact: true } });
    return sending.length + deciding.length > 0;
}
