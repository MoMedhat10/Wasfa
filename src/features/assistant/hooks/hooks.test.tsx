// @vitest-environment jsdom
import { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { InfiniteData, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import useAuthStore from "@/features/auth/store/auth";
import { axiosError } from "@/test/axios";
import { fakeToken } from "@/test/render";
import * as services from "../services";
import { AgentReply, MessageQuota, PendingAction, SessionDetail, SessionPage } from "../types";
import { assistantKeys } from "./keys";
import useDecideAction from "./useDecideAction";
import useSendMessage from "./useSendMessage";
import useSessionActions from "./useSessionActions";

vi.mock("../services");

const keys = assistantKeys("u1");
const quota: MessageQuota = { plan: "FREE", limit: 20, used: 3, remaining: 17, resetAt: "2026-12-21T22:00:00.000Z" };
const action: PendingAction = { id: "act1", summary: "Remove **milk**?", expiresAt: "2026-12-21T10:10:00.000Z" };

const detail = (id: string, over: Partial<SessionDetail> = {}): SessionDetail => ({
    id,
    title: id,
    createdAt: "2026-12-20T09:00:00.000Z",
    lastMessageAt: "2026-12-20T09:00:00.000Z",
    messages: [],
    pendingAction: null,
    ...over,
});

/** A promise the test resolves or rejects when it chooses. */
function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (err: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

let client: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;

beforeEach(() => {
    vi.resetAllMocks();
    client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    useAuthStore.setState({ accessToken: fakeToken("u1") });
});

describe("useSendMessage", () => {
    it("seeds a new conversation, then reports its id", async () => {
        const reply = deferred<AgentReply>();
        vi.mocked(services.sendMessage).mockReturnValue(reply.promise);
        const onSessionCreated = vi.fn(() => {
            // The cache is already seeded when the caller hears about the id (no loading flash).
            expect(client.getQueryData<SessionDetail>(keys.session("s1"))?.messages).toHaveLength(2);
        });
        const { result } = renderHook(() => useSendMessage({ onSessionCreated }), { wrapper });

        act(() => result.current.send("  lentil ideas \u200B"));
        await waitFor(() => expect(result.current.pending).toBe("lentil ideas"));
        expect(result.current.isSending).toBe(true);
        expect(services.sendMessage).toHaveBeenCalledWith("lentil ideas", undefined);

        await act(async () => reply.resolve({ reply: "Try **Koshari**.", sessionId: "s1", quota }));
        await waitFor(() => expect(onSessionCreated).toHaveBeenCalledWith("s1"));
        await waitFor(() => expect(result.current.isSending).toBe(false));
        expect(client.getQueryData(keys.quota)).toEqual(quota);
    });

    it("writes a late reply into the conversation it was sent from, even after switching away", async () => {
        client.setQueryData(keys.session("A"), detail("A", { pendingAction: action }));
        client.setQueryData(keys.session("B"), detail("B"));
        const reply = deferred<AgentReply>();
        vi.mocked(services.sendMessage).mockReturnValue(reply.promise);

        const { result, rerender, unmount } = renderHook(({ id }) => useSendMessage({ sessionId: id }), {
            wrapper,
            initialProps: { id: "A" },
        });
        act(() => result.current.send("what can I cook?"));
        await waitFor(() => expect(result.current.isSending).toBe(true));

        // The user opens chat B while A's reply is on the way: B's composer isn't busy.
        rerender({ id: "B" });
        expect(result.current.isSending).toBe(false);
        unmount();

        await act(async () => reply.resolve({ reply: "Koshari!", sessionId: "A" }));

        await waitFor(() =>
            expect(client.getQueryData<SessionDetail>(keys.session("A"))?.messages.map((m) => m.content)).toEqual([
                "what can I cook?",
                "Koshari!",
            ]),
        );
        // A new message cancels the old pending action.
        expect(client.getQueryData<SessionDetail>(keys.session("A"))?.pendingAction).toBeNull();
        expect(client.getQueryData<SessionDetail>(keys.session("B"))?.messages).toEqual([]);
    });

    it("shows the pending message again after coming back to the conversation", async () => {
        const reply = deferred<AgentReply>();
        vi.mocked(services.sendMessage).mockReturnValue(reply.promise);
        const first = renderHook(() => useSendMessage({ sessionId: "A" }), { wrapper });
        act(() => first.result.current.send("hello"));
        await waitFor(() => expect(first.result.current.isSending).toBe(true));
        first.unmount();

        const again = renderHook(() => useSendMessage({ sessionId: "A" }), { wrapper });
        expect(again.result.current.pending).toBe("hello");
        expect(again.result.current.isSending).toBe(true);
        await act(async () => reply.resolve({ reply: "hi", sessionId: "A" }));
    });

    it("keeps an unsaved new conversation locally when the reply has no id", async () => {
        vi.mocked(services.sendMessage).mockResolvedValue({ reply: "Sure." });
        const { result } = renderHook(() => useSendMessage(), { wrapper });
        act(() => result.current.send("hi"));
        await waitFor(() => expect(result.current.unsaved).toHaveLength(2));
    });

    it("takes the quota from a 429 and gives the text back", async () => {
        const used = { ...quota, used: 20, remaining: 0 };
        vi.mocked(services.sendMessage).mockRejectedValue(axiosError(429, { code: "AGENT_LIMIT", quota: used }));
        const { result } = renderHook(() => useSendMessage({ sessionId: "A" }), { wrapper });
        act(() => result.current.send("one more"));
        await waitFor(() => expect(result.current.failedText).toBe("one more"));
        expect(client.getQueryData(keys.quota)).toEqual(used);
        expect(result.current.isSending).toBe(false);
    });

    it("forgets a conversation the server no longer has", async () => {
        client.setQueryData(keys.session("gone"), detail("gone"));
        vi.mocked(services.sendMessage).mockRejectedValue(axiosError(404, { message: "Conversation not found" }));
        const { result } = renderHook(() => useSendMessage({ sessionId: "gone" }), { wrapper });
        act(() => result.current.send("hello?"));
        await waitFor(() => expect(result.current.error).toBeTruthy());
        expect(client.getQueryData(keys.session("gone"))).toBeUndefined();
    });

    it("ignores empty text", () => {
        const { result } = renderHook(() => useSendMessage(), { wrapper });
        act(() => result.current.send(" \n "));
        expect(services.sendMessage).not.toHaveBeenCalled();
    });
});

describe("useDecideAction", () => {
    it("adds the reply and shows the next pending action", async () => {
        client.setQueryData(keys.session("A"), detail("A", { pendingAction: action }));
        const next: PendingAction = { ...action, id: "act2", summary: "Remove **eggs**?" };
        const reply = deferred<AgentReply>();
        vi.mocked(services.decideAction).mockReturnValue(reply.promise);
        const onSuccess = vi.fn();
        const { result } = renderHook(() => useDecideAction("A"), { wrapper });

        act(() => result.current.decide("act1", true, { onSuccess }));
        await waitFor(() => expect(result.current.decidingApprove).toBe(true));
        expect(result.current.isDeciding).toBe(true);
        await act(async () => reply.resolve({ reply: "Removed milk.", sessionId: "A", pendingAction: next }));
        await waitFor(() => expect(onSuccess).toHaveBeenCalled());

        const data = client.getQueryData<SessionDetail>(keys.session("A"));
        expect(services.decideAction).toHaveBeenCalledWith("A", "act1", true);
        expect(data?.messages.map((m) => m.content)).toEqual(["Removed milk."]);
        expect(data?.pendingAction).toEqual(next);
        expect(client.getQueryData(keys.quota)).toBeUndefined();
    });
});

describe("useSessionActions", () => {
    const pages = (): InfiniteData<SessionPage> => ({
        pageParams: [1],
        pages: [{ sessions: [detail("A", { title: "Old" })], total: 1, page: 1, limit: 20, totalPages: 1 }],
    });

    it("renames at once and rolls back when the server refuses", async () => {
        client.setQueryData(keys.sessions, pages());
        const refusal = deferred<never>();
        vi.mocked(services.renameSession).mockReturnValue(refusal.promise);
        const { result } = renderHook(() => useSessionActions(), { wrapper });

        act(() => result.current.rename("A", "New"));
        await waitFor(() =>
            expect(client.getQueryData<InfiniteData<SessionPage>>(keys.sessions)?.pages[0].sessions[0].title).toBe("New"),
        );

        vi.mocked(services.fetchSessions).mockResolvedValue(pages().pages[0]);
        await act(async () => refusal.reject(axiosError(500)));
        await waitFor(() =>
            expect(client.getQueryData<InfiniteData<SessionPage>>(keys.sessions)?.pages[0].sessions[0].title).toBe("Old"),
        );
    });

    it("removes a deleted conversation from the list and the cache, then calls onDone", async () => {
        client.setQueryData(keys.sessions, pages());
        client.setQueryData(keys.session("A"), detail("A"));
        vi.mocked(services.deleteSession).mockResolvedValue(undefined);
        const onDone = vi.fn();
        const { result } = renderHook(() => useSessionActions(), { wrapper });

        act(() => result.current.remove("A", { onDone }));
        await waitFor(() => expect(onDone).toHaveBeenCalled());
        expect(client.getQueryData<InfiniteData<SessionPage>>(keys.sessions)?.pages[0].sessions).toEqual([]);
        expect(client.getQueryData(keys.session("A"))).toBeUndefined();
    });
});
