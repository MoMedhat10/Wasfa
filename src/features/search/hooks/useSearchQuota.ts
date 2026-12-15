import { useQuery } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";
import { fetchSearchQuota } from "../services";

/** Who is searching, for cache keys: results and quota both depend on it. */
export function useSearchViewer() {
    const { accessToken } = useAuthStore();
    return accessToken ? jwtDecode<JwtPayload>(accessToken)._id : "guest";
}

export const quotaKey = (viewer: string) => ["search-quota", viewer] as const;

/** Today's searches: used, left, and when they reset. Each search's response refreshes it too. */
export default function useSearchQuota() {
    const viewer = useSearchViewer();
    return useQuery({
        queryKey: quotaKey(viewer),
        queryFn: fetchSearchQuota,
        staleTime: 60_000,
    });
}
