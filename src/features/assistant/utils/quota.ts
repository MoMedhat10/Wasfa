import { AGENT_MESSAGES_PER_DAY } from "@/features/plans/data/plans";
import { upgradePath } from "@/features/plans/upgradePath";
import { MessageQuota } from "../types";

/** "12:00 AM": when the count resets, in the user's own time. */
export const resetTime = (quota: MessageQuota) =>
    new Date(quota.resetAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** At or below this many messages left, the meter turns amber (FD-030). */
export const LOW_MESSAGES = 3;

/** "14 of 20 messages left today", or null for admins (no limit, no meter). */
export function messagesLine(quota: MessageQuota): string | null {
    if (quota.limit === null || quota.remaining === null) return null;
    if (!quota.remaining) return `No messages left today · more at ${resetTime(quota)}`;
    return `${quota.remaining} of ${quota.limit} message${quota.remaining === 1 ? "" : "s"} left today`;
}

export interface Offer {
    body: string;
    cta?: { to: string; label: string };
}

/** What to say, and where to send the user, once today's messages are used up (FD-031). */
export function agentOffer(quota: MessageQuota): Offer {
    const reset = `Your messages come back at ${resetTime(quota)}.`;
    switch (quota.plan) {
        case "FREE":
            return {
                body: `Basic gives you ${AGENT_MESSAGES_PER_DAY.BASIC} a day, Pro ${AGENT_MESSAGES_PER_DAY.PRO}. ${reset}`,
                cta: { to: upgradePath("assistant"), label: "See plans" },
            };
        case "BASIC":
            return {
                body: `Pro gives you ${AGENT_MESSAGES_PER_DAY.PRO} a day. ${reset}`,
                cta: { to: upgradePath("assistant"), label: "Go Pro" },
            };
        default:
            return { body: reset };
    }
}
