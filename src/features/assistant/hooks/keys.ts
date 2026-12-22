import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";

/** React Query keys, scoped to the user so two accounts in one browser never share cached chats (FD-008). */
export const assistantKeys = (userId: string) => ({
    all: ["assistant", userId] as const,
    quota: ["assistant", userId, "quota"] as const,
    sessions: ["assistant", userId, "sessions"] as const,
    session: (id: string) => ["assistant", userId, "session", id] as const,
    /** One per conversation ("new" for a chat without an id yet), so its pending send survives a remount (FD-016). */
    send: (sessionId?: string) => ["assistant", userId, "send", sessionId ?? "new"] as const,
    /** One per conversation (FD-026). */
    decide: (sessionId: string) => ["assistant", userId, "decide", sessionId] as const,
});

export type AssistantKeys = ReturnType<typeof assistantKeys>;

/** Who is chatting: the signed-in user, or null for guests (the assistant is for signed-in users only). */
export function useAssistantViewer() {
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    return { userId: decoded?._id ?? null, isAdmin: !!decoded?.isAdmin };
}

/** The viewer's keys. For guests they use "guest", but every query is disabled then. */
export function useAssistantKeys() {
    const { userId } = useAssistantViewer();
    return { userId, keys: assistantKeys(userId ?? "guest") };
}
