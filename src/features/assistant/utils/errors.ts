import { AxiosError } from "axios";
import { apiErrorCode, apiStatus } from "@/features/auth/utils/apiError";
import { AgentErrorCode, MessageQuota } from "../types";

const AGENT_CODES: readonly AgentErrorCode[] = ["CONVERSATION_BUSY", "DUPLICATE_MESSAGE", "AGENT_LIMIT", "ACTION_NOT_FOUND"];

/** The agent's own error code, or undefined for anything else (network, validation, 500…). */
export function agentErrorCode(err: unknown): AgentErrorCode | undefined {
    const code = apiErrorCode(err);
    return AGENT_CODES.find((known) => known === code);
}

/** The quota sent with a 429 "daily messages used up", or undefined for any other error. Modelled on searchLimitOf. */
export function agentLimitOf(err: unknown): MessageQuota | undefined {
    if (apiStatus(err) !== 429 || agentErrorCode(err) !== "AGENT_LIMIT") return undefined;
    return ((err as AxiosError).response?.data as { quota?: MessageQuota }).quota;
}

/** The conversation is gone or isn't this user's: a 404 with no code. Not the same as ACTION_NOT_FOUND. */
export const isSessionNotFound = (err: unknown) => apiStatus(err) === 404 && apiErrorCode(err) === undefined;
