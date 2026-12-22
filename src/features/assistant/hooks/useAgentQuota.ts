import { useQuery } from "@tanstack/react-query";
import { fetchAgentQuota } from "../services";
import { useAssistantKeys } from "./keys";

/** Today's messages. Kept current by each reply and each 429, so it rarely needs a request of its own (FD-011). */
export default function useAgentQuota() {
    const { userId, keys } = useAssistantKeys();
    return useQuery({ queryKey: keys.quota, queryFn: fetchAgentQuota, enabled: !!userId, staleTime: 60_000 });
}
