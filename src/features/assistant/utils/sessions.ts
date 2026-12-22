import { SessionView } from "../types";

export type GroupLabel = "Today" | "Yesterday" | "Previous 7 days" | "Previous 30 days" | "Older";

export interface SessionGroup {
    label: GroupLabel;
    sessions: SessionView[];
}

const ORDER: GroupLabel[] = ["Today", "Yesterday", "Previous 7 days", "Previous 30 days", "Older"];
const DAY_MS = 86_400_000;

const startOfDay = (date: Date) => {
    const day = new Date(date);
    day.setHours(0, 0, 0, 0);
    return day;
};

/** Whole local days between two dates' midnights (DST-safe: rounded). */
const daysBetween = (earlier: Date, later: Date) => Math.round((startOfDay(later).getTime() - startOfDay(earlier).getTime()) / DAY_MS);

function labelFor(lastMessageAt: string, now: Date): GroupLabel {
    const days = daysBetween(new Date(lastMessageAt), now);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days <= 7) return "Previous 7 days";
    if (days <= 30) return "Previous 30 days";
    return "Older";
}

/**
 * Conversations by when they were last used, in the user's own time zone (FD-039).
 * Empty groups are dropped, and the server's order (newest first) is kept inside each group.
 */
export function groupSessions(sessions: SessionView[], now: Date): SessionGroup[] {
    const byLabel = new Map<GroupLabel, SessionView[]>();
    for (const session of sessions) {
        const label = labelFor(session.lastMessageAt, now);
        byLabel.set(label, [...(byLabel.get(label) ?? []), session]);
    }
    return ORDER.filter((label) => byLabel.has(label)).map((label) => ({ label, sessions: byLabel.get(label)! }));
}
