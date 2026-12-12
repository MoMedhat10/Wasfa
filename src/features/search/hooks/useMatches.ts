import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";
import { fetchMatches } from "../services";

/**
 * Matches for the cook's list. While a changed list loads, the previous results stay on
 * screen (`isPlaceholderData`) so the page can dim them instead of flashing a skeleton.
 */
export default function useMatches(list: string[]) {
    const { accessToken } = useAuthStore();
    // Which recipes come back locked depends on who asks, so the cache is per user.
    const viewer = accessToken ? jwtDecode<JwtPayload>(accessToken)._id : "guest";
    const key = [...list].sort();
    return useQuery({
        queryKey: ["search-matches", viewer, key],
        queryFn: () => fetchMatches(list),
        enabled: list.length > 0,
        placeholderData: keepPreviousData,
        staleTime: 60_000,
    });
}
