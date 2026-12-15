import { AxiosError } from "axios";
import { SearchQuota } from "../types";

/** The quota sent with a 429 "daily search limit reached", or undefined for any other error. */
export function searchLimitOf(err: unknown): SearchQuota | undefined {
    if (!(err instanceof AxiosError) || err.response?.status !== 429) return undefined;
    const body = err.response.data as { code?: string; quota?: SearchQuota } | undefined;
    return body?.code === "SEARCH_LIMIT" ? body.quota : undefined;
}

/** "9:00 PM": when the count resets, in the cook's own time. */
export const resetTime = (quota: SearchQuota) =>
    new Date(quota.resetAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** "7 of 10 searches left today" / "Unlimited searches". */
export function quotaLine(quota: SearchQuota): string {
    if (quota.limit === null) return "Unlimited searches";
    if (!quota.remaining) return `No searches left today · more at ${resetTime(quota)}`;
    return `${quota.remaining} of ${quota.limit} search${quota.limit === 1 ? "" : "es"} left today`;
}
