import { useQuery } from "@tanstack/react-query";
import { fetchSession } from "../services";
import { isSessionNotFound } from "../utils/errors";
import { useAssistantKeys } from "./keys";

/** One conversation's messages and pending action. Skipped for a new chat (no id). */
export default function useSession(id?: string) {
    const { userId, keys } = useAssistantKeys();
    return useQuery({
        queryKey: keys.session(id ?? ""),
        queryFn: () => fetchSession(id!),
        enabled: !!userId && !!id,
        staleTime: 60_000,
        // A missing conversation won't appear by retrying.
        retry: (failures, err) => !isSessionNotFound(err) && failures < 3,
    });
}
