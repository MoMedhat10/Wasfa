import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiStatus } from "@/features/auth/utils/apiError";
import { fetchMatches } from "../services";
import { searchLimitOf } from "../utils/quota";
import { quotaKey, useSearchViewer } from "./useSearchQuota";

/**
 * Matches for the list the cook last searched. While a changed list loads, the previous results
 * stay on screen (`isPlaceholderData`) so the page can dim them instead of flashing a skeleton.
 * Every response carries today's quota, which keeps the "searches left" count current.
 */
export default function useMatches(list: string[]) {
    const queryClient = useQueryClient();
    // Which recipes come back locked depends on who asks, so the cache is per user.
    const viewer = useSearchViewer();
    const key = [...list].sort();
    return useQuery({
        queryKey: ["search-matches", viewer, key],
        queryFn: async () => {
            try {
                const data = await fetchMatches(list);
                if (data.quota) queryClient.setQueryData(quotaKey(viewer), data.quota);
                return data.recipes;
            } catch (err) {
                const quota = searchLimitOf(err);
                if (quota) queryClient.setQueryData(quotaKey(viewer), quota);
                throw err;
            }
        },
        enabled: list.length > 0,
        placeholderData: keepPreviousData,
        // Results only change when the cook searches again; a refetch would just add load.
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        // A used-up limit won't come back by retrying.
        retry: (failures, err) => apiStatus(err) !== 429 && failures < 3,
    });
}
