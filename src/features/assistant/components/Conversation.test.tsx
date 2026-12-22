// @vitest-environment jsdom
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axiosError } from "@/test/axios";
import { renderWithProviders } from "@/test/render";
import { SUGGESTIONS } from "../constants";
import { assistantKeys } from "../hooks/keys";
import * as services from "../services";
import { AgentReply, SessionDetail } from "../types";
import Conversation from "./Conversation";

vi.mock("../services");

const keys = assistantKeys("u1");

const detail = (id: string, contents: string[] = []): SessionDetail => ({
    id,
    title: id,
    createdAt: "2026-12-20T09:00:00.000Z",
    lastMessageAt: "2026-12-20T09:00:00.000Z",
    messages: contents.map((content, i) => ({ role: i % 2 ? "assistant" : "user", content })),
    pendingAction: null,
});

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((res) => {
        resolve = res;
    });
    return { promise, resolve };
}

const box = () => screen.getByRole("textbox", { name: "Message the assistant" });

afterEach(() => {
    vi.useRealTimers();
});

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(services.fetchSessions).mockResolvedValue({ sessions: [], total: 0, page: 1, limit: 20, totalPages: 0 });
});

describe("Conversation", () => {
    it("starts a new chat from a suggestion: the bubble and thinking, then the reply and the new id", async () => {
        const reply = deferred<AgentReply>();
        vi.mocked(services.sendMessage).mockReturnValue(reply.promise);
        const onSessionCreated = vi.fn();
        renderWithProviders(<Conversation onSessionCreated={onSessionCreated} onNotFound={vi.fn()} />);

        await userEvent.click(screen.getByRole("button", { name: SUGGESTIONS[0] }));

        const log = await screen.findByRole("log");
        expect(log).toHaveTextContent(SUGGESTIONS[0]);
        expect(log).toHaveTextContent("Wasfa is thinking…");
        expect(services.sendMessage).toHaveBeenCalledWith(SUGGESTIONS[0], undefined);

        await act(async () => reply.resolve({ reply: "Try a shakshuka.", sessionId: "s1" }));
        await waitFor(() => expect(onSessionCreated).toHaveBeenCalledWith("s1"));
    });

    it("shows a saved conversation and adds the next turn to it", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(detail("A", ["hi", "Hello! What are we cooking?"]));
        vi.mocked(services.sendMessage).mockResolvedValue({ reply: "Koshari it is.", sessionId: "A" });
        renderWithProviders(<Conversation sessionId="A" onSessionCreated={vi.fn()} onNotFound={vi.fn()} />);

        expect(await screen.findByText("Hello! What are we cooking?")).toBeInTheDocument();
        await userEvent.type(box(), "something with lentils{Enter}");

        expect(await screen.findByText("Koshari it is.")).toBeInTheDocument();
        expect(services.sendMessage).toHaveBeenCalledWith("something with lentils", "A");
        expect(box()).toHaveFocus();
    });

    it("puts a late reply into the chat it came from after the user switched to another (FD-016)", async () => {
        vi.mocked(services.fetchSession).mockImplementation(async (id) => detail(id, [`hello from ${id}`, "hi"]));
        const reply = deferred<AgentReply>();
        vi.mocked(services.sendMessage).mockReturnValue(reply.promise);
        const props = { onSessionCreated: vi.fn(), onNotFound: vi.fn() };

        const { client, rerender } = renderWithProviders(<Conversation key="A" sessionId="A" {...props} />);
        await screen.findByText("hello from A");
        await userEvent.type(box(), "question for A{Enter}");
        await screen.findByText("Wasfa is thinking…");

        rerender(<Conversation key="B" sessionId="B" {...props} />);
        await screen.findByText("hello from B");
        expect(screen.queryByText("Wasfa is thinking…")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();

        await act(async () => reply.resolve({ reply: "Answer for A", sessionId: "A" }));

        await waitFor(() =>
            expect(client.getQueryData<SessionDetail>(keys.session("A"))?.messages.at(-1)?.content).toBe("Answer for A"),
        );
        expect(screen.queryByText("Answer for A")).not.toBeInTheDocument();
        expect(client.getQueryData<SessionDetail>(keys.session("B"))?.messages).toHaveLength(2);
    });

    it("gives the text back with the busy wording when sending fails", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(detail("A", ["hi", "hello"]));
        vi.mocked(services.sendMessage).mockRejectedValue(
            axiosError(409, { message: "Still working on your last message.", code: "CONVERSATION_BUSY" }),
        );
        vi.mocked(services.fetchAgentQuota).mockResolvedValue({ plan: "FREE", limit: 20, used: 1, remaining: 19, resetAt: "x" });
        renderWithProviders(<Conversation sessionId="A" onSessionCreated={vi.fn()} onNotFound={vi.fn()} />);

        await screen.findByText("hello");
        await userEvent.type(box(), "again?{Enter}");

        expect(await screen.findByRole("alert")).toHaveTextContent("Still answering your previous message. Try again in a moment.");
        expect(box()).toHaveValue("again?");
    });

    it("reports a conversation that doesn't exist", async () => {
        vi.mocked(services.fetchSession).mockRejectedValue(axiosError(404, { message: "Conversation not found" }));
        const onNotFound = vi.fn();
        renderWithProviders(<Conversation sessionId="gone" onSessionCreated={vi.fn()} onNotFound={onNotFound} />);
        await waitFor(() => expect(onNotFound).toHaveBeenCalled());
    });

    it("offers to try again when a conversation fails to load", async () => {
        // useSession retries 3 times with backoff before giving up: skip the waiting.
        vi.useFakeTimers({ shouldAdvanceTime: true });
        vi.mocked(services.fetchSession)
            .mockRejectedValueOnce(axiosError(500))
            .mockRejectedValueOnce(axiosError(500))
            .mockRejectedValueOnce(axiosError(500))
            .mockRejectedValueOnce(axiosError(500))
            .mockResolvedValue(detail("A", ["hi", "Back again"]));
        renderWithProviders(<Conversation sessionId="A" onSessionCreated={vi.fn()} onNotFound={vi.fn()} />);

        await act(() => vi.advanceTimersByTimeAsync(10_000));
        await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
        expect(await screen.findByText("Back again")).toBeInTheDocument();
    });
});
