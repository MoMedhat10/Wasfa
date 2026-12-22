import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchSessions } from "../services";
import { useAssistantKeys } from "./keys";

/** The user's conversations, newest first, a page at a time for "Load more" (FD-011). */
export default function useSessions() {
    const { userId, keys } = useAssistantKeys();
    const query = useInfiniteQuery({
        queryKey: keys.sessions,
        initialPageParam: 1,
        queryFn: ({ pageParam }) => fetchSessions(pageParam),
        getNextPageParam: (last, _all, lastPageParam) => (lastPageParam < last.totalPages ? lastPageParam + 1 : undefined),
        enabled: !!userId,
    });

    const sessions = query.data?.pages.flatMap((page) => page.sessions) ?? [];
    return { ...query, sessions };
}
