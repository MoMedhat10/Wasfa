import api from "@/common/api";
import { SESSIONS_PAGE_SIZE } from "../constants";
import { AgentReply, MessageQuota, SessionDetail, SessionPage, SessionView } from "../types";

// No timeout on purpose: a reply can take several seconds.

/** Leave out sessionId to start a new conversation; the reply carries its id. Counts against today's quota; 429 once it's used up. */
export const sendMessage = async (message: string, sessionId?: string) =>
    (await api.post<AgentReply>("/agent", sessionId ? { message, sessionId } : { message })).data;

/** Approve or reject the change the assistant is waiting on. Doesn't count against the quota. */
export const decideAction = async (sessionId: string, actionId: string, approve: boolean) =>
    (await api.post<AgentReply>(`/agent/sessions/${sessionId}/actions/${actionId}`, { approve })).data;

/** Today's messages; counts nothing. */
export const fetchAgentQuota = async () => (await api.get<{ quota: MessageQuota }>("/agent/quota")).data.quota;

export const fetchSessions = async (page = 1, limit = SESSIONS_PAGE_SIZE) =>
    (await api.get<SessionPage>("/agent/sessions", { params: { page, limit } })).data;

export const fetchSession = async (id: string) => (await api.get<SessionDetail>(`/agent/sessions/${id}`)).data;

export const renameSession = async (id: string, title: string) =>
    (await api.patch<SessionView>(`/agent/sessions/${id}`, { title })).data;

/** Permanent: the conversation and all its messages. */
export const deleteSession = async (id: string): Promise<void> => {
    await api.delete(`/agent/sessions/${id}`);
};
