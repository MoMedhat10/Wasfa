import { describe, expect, it } from "vitest";
import { axiosError, networkError } from "@/test/axios";
import { MessageQuota } from "../types";
import { agentErrorCode, agentLimitOf, isSessionNotFound } from "./errors";

const quota: MessageQuota = { plan: "FREE", limit: 20, used: 20, remaining: 0, resetAt: "2026-12-21T22:00:00.000Z" };

describe("agentLimitOf", () => {
    it("returns the quota for a 429 AGENT_LIMIT", () => {
        expect(agentLimitOf(axiosError(429, { message: "x", code: "AGENT_LIMIT", quota }))).toEqual(quota);
    });

    it("ignores the search limit, a 429 with no code and other statuses", () => {
        expect(agentLimitOf(axiosError(429, { code: "SEARCH_LIMIT", quota }))).toBeUndefined();
        expect(agentLimitOf(axiosError(429, { message: "Too many requests" }))).toBeUndefined();
        expect(agentLimitOf(axiosError(409, { code: "AGENT_LIMIT", quota }))).toBeUndefined();
        expect(agentLimitOf(networkError())).toBeUndefined();
    });
});

describe("agentErrorCode", () => {
    it("tells busy and duplicate apart on a 409", () => {
        expect(agentErrorCode(axiosError(409, { code: "CONVERSATION_BUSY" }))).toBe("CONVERSATION_BUSY");
        expect(agentErrorCode(axiosError(409, { code: "DUPLICATE_MESSAGE" }))).toBe("DUPLICATE_MESSAGE");
    });

    it("recognizes ACTION_NOT_FOUND on a 404", () => {
        expect(agentErrorCode(axiosError(404, { code: "ACTION_NOT_FOUND" }))).toBe("ACTION_NOT_FOUND");
    });

    it("is undefined for unknown codes, no body, network errors and plain errors", () => {
        expect(agentErrorCode(axiosError(429, { code: "SEARCH_LIMIT" }))).toBeUndefined();
        expect(agentErrorCode(axiosError(400, { code: 42 }))).toBeUndefined();
        expect(agentErrorCode(axiosError(500))).toBeUndefined();
        expect(agentErrorCode(networkError())).toBeUndefined();
        expect(agentErrorCode(new Error("boom"))).toBeUndefined();
    });
});

describe("isSessionNotFound", () => {
    it("is true for a 404 with no code", () => {
        expect(isSessionNotFound(axiosError(404, { message: "Conversation not found" }))).toBe(true);
        expect(isSessionNotFound(axiosError(404))).toBe(true);
    });

    it("is false for ACTION_NOT_FOUND, other statuses and network errors", () => {
        expect(isSessionNotFound(axiosError(404, { code: "ACTION_NOT_FOUND" }))).toBe(false);
        expect(isSessionNotFound(axiosError(500))).toBe(false);
        expect(isSessionNotFound(networkError())).toBe(false);
    });
});
