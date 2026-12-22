// @vitest-environment jsdom
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axiosError } from "@/test/axios";
import { renderWithProviders } from "@/test/render";
import * as services from "../services";
import { AgentReply, PendingAction, SessionDetail } from "../types";
import Conversation from "./Conversation";
import PendingActionCard from "./PendingActionCard";

vi.mock("../services");

const NOW = Date.parse("2026-12-21T10:00:00.000Z");
const inMs = (ms: number) => new Date(NOW + ms).toISOString();

const milk: PendingAction = { id: "A", summary: "Remove **2 cups milk** from your shopping list?", expiresAt: inMs(9.5 * 60_000) };
const eggs: PendingAction = { id: "B", summary: "Remove **6 eggs** from your shopping list?", expiresAt: inMs(9.5 * 60_000) };

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((res) => {
        resolve = res;
    });
    return { promise, resolve };
}

const renderCard = (props: Partial<Parameters<typeof PendingActionCard>[0]> = {}) =>
    render(
        <MemoryRouter>
            <PendingActionCard action={milk} onDecide={vi.fn()} deciding={false} blocked={false} {...props} />
        </MemoryRouter>,
    );

const button = (name: string | RegExp) => screen.getByRole("button", { name });

afterEach(() => {
    vi.useRealTimers();
});

describe("PendingActionCard", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true });
    });

    it("shows the summary with its bold item, both buttons, and the time left", async () => {
        const onDecide = vi.fn();
        renderCard({ onDecide });
        const card = screen.getByRole("group", { name: "Waiting for your OK" });
        expect(within(card).getByText("2 cups milk").tagName).toBe("STRONG");
        expect(card).toHaveTextContent("Expires in 9 min · Sending a new message cancels this.");

        await userEvent.click(button("Reject"));
        expect(onDecide).toHaveBeenCalledWith(false);
    });

    it("shows the spinner on the clicked button only, with both buttons off", () => {
        renderCard({ deciding: true, decidingApprove: true });
        expect(button("Approving…")).toBeDisabled();
        expect(button("Reject")).toBeDisabled();
    });

    it("turns both buttons off while a message is being answered", () => {
        renderCard({ blocked: true });
        expect(button("Approve")).toBeDisabled();
        expect(button("Reject")).toBeDisabled();
    });

    it("expires by itself, with the buttons off", () => {
        renderCard({ action: { ...milk, expiresAt: inMs(45_000) } });
        expect(screen.getByRole("group")).toHaveTextContent("Expires in under a minute");

        act(() => {
            vi.advanceTimersByTime(60_000);
        });
        expect(screen.getByRole("group")).toHaveTextContent("This request expired. Ask again if you still want it.");
        expect(button("Approve")).toBeDisabled();
    });
});

describe("Approving in a conversation", () => {
    const session = (over: Partial<SessionDetail> = {}): SessionDetail => ({
        id: "s1",
        title: "List",
        createdAt: "2026-12-21T09:00:00.000Z",
        lastMessageAt: "2026-12-21T09:00:00.000Z",
        messages: [
            { role: "user", content: "remove milk and eggs" },
            { role: "assistant", content: `Please confirm: ${milk.summary}` },
        ],
        pendingAction: milk,
        ...over,
    });

    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true });
        vi.mocked(services.fetchSessions).mockResolvedValue({ sessions: [], total: 0, page: 1, limit: 20, totalPages: 0 });
    });

    const renderConversation = () =>
        renderWithProviders(<Conversation sessionId="s1" onSessionCreated={vi.fn()} onNotFound={vi.fn()} />);

    it("hides the confirm echo, then approves A, shows B, and rejects B", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(session());
        const first = deferred<AgentReply>();
        vi.mocked(services.decideAction)
            .mockReturnValueOnce(first.promise)
            .mockResolvedValueOnce({ reply: "OK, I kept the eggs.", sessionId: "s1" });
        renderConversation();

        await screen.findByRole("group", { name: "Waiting for your OK" });
        expect(screen.queryByText(/Please confirm:/)).not.toBeInTheDocument();

        await userEvent.click(button("Approve"));
        expect(await screen.findByText("Wasfa is thinking…")).toBeInTheDocument();
        expect(button("Waiting for the reply")).toBeDisabled();

        await act(async () => first.resolve({ reply: "Removed the milk.", sessionId: "s1", pendingAction: eggs }));

        expect(await screen.findByText("Removed the milk.")).toBeInTheDocument();
        expect(screen.getAllByRole("status").some((s) => s.textContent?.includes("Approved:"))).toBe(true);
        const cardB = screen.getByRole("group", { name: "Waiting for your OK" });
        expect(cardB).toHaveTextContent("6 eggs");
        expect(services.decideAction).toHaveBeenLastCalledWith("s1", "A", true);

        await userEvent.click(within(cardB).getByRole("button", { name: "Reject" }));
        expect(await screen.findByText("OK, I kept the eggs.")).toBeInTheDocument();
        expect(services.decideAction).toHaveBeenLastCalledWith("s1", "B", false);
        expect(screen.queryByRole("group", { name: "Waiting for your OK" })).not.toBeInTheDocument();

        // The thread reads: question, ✓ note, reply, ✕ note, reply. No "Please confirm" echo.
        const text = screen.getByRole("log").textContent ?? "";
        const order = ["remove milk and eggs", "Approved:", "Removed the milk.", "Rejected:", "OK, I kept the eggs."].map((s) => text.indexOf(s));
        expect(order.every((i) => i >= 0)).toBe(true);
        expect([...order].sort((a, b) => a - b)).toEqual(order);
        expect(text).not.toContain("Please confirm:");
    });

    it("refreshes the conversation when the action is no longer waiting", async () => {
        vi.mocked(services.fetchSession)
            .mockResolvedValueOnce(session())
            .mockResolvedValue(session({ pendingAction: null }));
        vi.mocked(services.decideAction).mockRejectedValue(axiosError(404, { code: "ACTION_NOT_FOUND" }));
        renderConversation();

        await userEvent.click(await screen.findByRole("button", { name: "Approve" }));

        await waitFor(() => expect(services.fetchSession).toHaveBeenCalledTimes(2));
        await waitFor(() => expect(screen.queryByRole("group", { name: "Waiting for your OK" })).not.toBeInTheDocument());
    });

    it("leaves the card's buttons off while a message is on its way", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(session());
        vi.mocked(services.sendMessage).mockReturnValue(deferred<AgentReply>().promise);
        renderConversation();

        await screen.findByRole("group", { name: "Waiting for your OK" });
        await userEvent.type(screen.getByRole("textbox", { name: "Message the assistant" }), "never mind{Enter}");

        await waitFor(() => expect(button("Approve")).toBeDisabled());
        expect(button("Reject")).toBeDisabled();
    });
});
