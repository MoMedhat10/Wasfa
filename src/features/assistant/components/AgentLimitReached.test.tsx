// @vitest-environment jsdom
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axiosError } from "@/test/axios";
import { renderWithProviders } from "@/test/render";
import * as services from "../services";
import { MessageQuota, SessionDetail } from "../types";
import AgentLimitReached from "./AgentLimitReached";
import Conversation from "./Conversation";

vi.mock("../services");

// The real time: a fixed date would put resetAt in the past one day, and the panel would ask for a new count.
const NOW = Date.now();
const quota = (over: Partial<MessageQuota> = {}): MessageQuota => ({
    plan: "FREE",
    limit: 20,
    used: 19,
    remaining: 1,
    resetAt: new Date(NOW + 12 * 3_600_000).toISOString(),
    ...over,
});

const session = (over: Partial<SessionDetail> = {}): SessionDetail => ({
    id: "s1",
    title: "Dinner",
    createdAt: "2026-12-21T09:00:00.000Z",
    lastMessageAt: "2026-12-21T09:00:00.000Z",
    messages: [
        { role: "user", content: "hi" },
        { role: "assistant", content: "Hello! What are we cooking?" },
    ],
    pendingAction: null,
    ...over,
});

const box = () => screen.queryByRole("textbox", { name: "Message the assistant" });

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(services.fetchSessions).mockResolvedValue({ sessions: [], total: 0, page: 1, limit: 20, totalPages: 0 });
});

afterEach(() => {
    vi.useRealTimers();
});

describe("AgentLimitReached", () => {
    const renderPanel = (q: MessageQuota) =>
        render(
            <MemoryRouter>
                <AgentLimitReached quota={{ ...q, used: q.limit ?? 0, remaining: 0 }} justHit onReset={vi.fn()} />
            </MemoryRouter>,
        );

    it("offers Free users the plans", () => {
        renderPanel(quota());
        expect(screen.getByRole("heading")).toHaveTextContent("That’s your 20 messages for today.");
        expect(screen.getByRole("link", { name: "See plans" })).toHaveAttribute("href", "/upgrade?reason=assistant");
    });

    it("offers Basic users Pro", () => {
        renderPanel(quota({ plan: "BASIC", limit: 100 }));
        expect(screen.getByRole("link", { name: "Go Pro" })).toHaveAttribute("href", "/upgrade?reason=assistant");
    });

    it("gives Pro users only the reset time", () => {
        renderPanel(quota({ plan: "PRO", limit: 300 }));
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Your messages come back at");
    });

    it("asks for the new count once the reset time has passed", () => {
        vi.useFakeTimers({ now: NOW });
        const onReset = vi.fn();
        render(
            <MemoryRouter>
                <AgentLimitReached quota={quota({ remaining: 0, resetAt: new Date(NOW + 30_000).toISOString() })} justHit={false} onReset={onReset} />
            </MemoryRouter>,
        );
        expect(onReset).not.toHaveBeenCalled();
        act(() => {
            vi.advanceTimersByTime(60_000);
        });
        expect(onReset).toHaveBeenCalled();
    });
});

describe("The daily limit in a conversation", () => {
    const renderConversation = () =>
        renderWithProviders(<Conversation sessionId="s1" onSessionCreated={vi.fn()} onNotFound={vi.fn()} />);

    it("shows the meter, then replaces the composer with the panel after a 429", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(session());
        vi.mocked(services.fetchAgentQuota).mockResolvedValue(quota());
        vi.mocked(services.sendMessage).mockRejectedValue(
            axiosError(429, { message: "limit", code: "AGENT_LIMIT", quota: quota({ used: 20, remaining: 0 }) }),
        );
        renderConversation();

        expect(await screen.findByText("1 of 20 message left today")).toHaveClass("text-amber");
        await userEvent.type(box()!, "one more{Enter}");

        expect(await screen.findByRole("alert")).toHaveTextContent("That’s your 20 messages for today.");
        expect(box()).not.toBeInTheDocument();
        // The thread stays readable.
        expect(screen.getByText("Hello! What are we cooking?")).toBeInTheDocument();
    });

    it("opens straight onto the panel when already at the limit, without an alert", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(session());
        vi.mocked(services.fetchAgentQuota).mockResolvedValue(quota({ used: 20, remaining: 0 }));
        renderConversation();

        expect(await screen.findByRole("region", { name: "Daily messages used up" })).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(box()).not.toBeInTheDocument();
    });

    it("still lets the user approve a change at the limit", async () => {
        const action = { id: "A", summary: "Remove **milk** from your shopping list?", expiresAt: new Date(Date.now() + 600_000).toISOString() };
        vi.mocked(services.fetchSession).mockResolvedValue(session({ pendingAction: action }));
        vi.mocked(services.fetchAgentQuota).mockResolvedValue(quota({ used: 20, remaining: 0 }));
        vi.mocked(services.decideAction).mockResolvedValue({ reply: "Removed the milk.", sessionId: "s1" });
        renderConversation();

        await screen.findByRole("region", { name: "Daily messages used up" });
        await userEvent.click(screen.getByRole("button", { name: "Approve" }));
        expect(await screen.findByText("Removed the milk.")).toBeInTheDocument();
        expect(services.decideAction).toHaveBeenCalledWith("s1", "A", true);
    });

    it("never shows a meter or the panel to admins", async () => {
        vi.mocked(services.fetchSession).mockResolvedValue(session());
        vi.mocked(services.fetchAgentQuota).mockResolvedValue({ plan: "ADMIN", limit: null, used: 500, remaining: null, resetAt: quota().resetAt });
        renderConversation();

        await screen.findByText("Hello! What are we cooking?");
        await waitFor(() => expect(services.fetchAgentQuota).toHaveBeenCalled());
        expect(screen.queryByText(/left today/)).not.toBeInTheDocument();
        expect(box()).toBeInTheDocument();
    });
});
