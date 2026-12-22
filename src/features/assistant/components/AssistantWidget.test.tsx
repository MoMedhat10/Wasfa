// @vitest-environment jsdom
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setWideScreen } from "@/test/media";
import { renderWithProviders } from "@/test/render";
import * as services from "../services";
import { SessionDetail } from "../types";
import AssistantWidget from "./AssistantWidget";

vi.mock("../services");
// The switch is read at build time; these tests are about the widget itself (FD-051).
vi.mock("../flag", () => ({ assistantEnabled: true }));

const STORAGE_KEY = "wasfa:assistant-widget:u1";
const now = new Date().toISOString();

const detail = (id: string, title: string): SessionDetail => ({
    id,
    title,
    createdAt: now,
    lastMessageAt: now,
    messages: [
        { role: "user", content: title },
        { role: "assistant", content: "Here’s an idea." },
    ],
    pendingAction: null,
});

/** Shows where the router is, to check Open full page. */
function Where() {
    return <output data-testid="where">{useLocation().pathname}</output>;
}

const renderWidget = (route = "/", userId: string | null = "u1") =>
    renderWithProviders(
        <>
            <AssistantWidget />
            <Where />
        </>,
        { route, userId },
    );

const launcher = () => screen.getByRole("button", { name: /the assistant$/ });

async function openPanel() {
    await userEvent.click(launcher());
    return screen.findByRole("dialog", { name: "Wasfa assistant" });
}

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(services.fetchAgentQuota).mockResolvedValue({ plan: "FREE", limit: 20, used: 1, remaining: 19, resetAt: now });
    vi.mocked(services.fetchSessions).mockResolvedValue({ sessions: [], total: 0, page: 1, limit: 20, totalPages: 0 });
    setWideScreen(true);
});

describe("AssistantWidget: where it shows", () => {
    it.each(["/", "/recipe/r1", "/search", "/shopping-list"])("shows the button on %s", (route) => {
        renderWidget(route);
        expect(screen.getByRole("button", { name: "Open the assistant" })).toBeInTheDocument();
    });

    it.each(["/assistant", "/assistant/s1", "/login", "/admin/users", "/upgrade", "/nope"])("hides it on %s", (route) => {
        renderWidget(route);
        expect(screen.queryByRole("button", { name: "Open the assistant" })).not.toBeInTheDocument();
    });
});

describe("AssistantWidget: the panel", () => {
    it("opens beside the page, starts in the message box, and Esc closes it back to the button", async () => {
        renderWidget();
        const panel = await openPanel();

        expect(panel).toHaveAttribute("aria-modal", "false");
        expect(panel).toHaveAttribute("data-lenis-prevent");
        expect(launcher()).toHaveAttribute("aria-expanded", "true");
        expect(launcher()).toHaveAttribute("aria-controls", panel.id);
        await waitFor(() => expect(within(panel).getByRole("textbox", { name: "Message the assistant" })).toHaveFocus());

        await userEvent.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole("button", { name: "Open the assistant" })).toHaveFocus());
    });

    it("shows guests the intro, with a way back to this page after signing in", async () => {
        renderWidget("/recipe/r1?tab=reviews", null);
        const panel = await openPanel();

        expect(within(panel).getByRole("link", { name: "Sign in to chat" })).toHaveAttribute(
            "href",
            `/login?next=${encodeURIComponent("/recipe/r1?tab=reviews")}`,
        );
        expect(within(panel).queryByRole("button", { name: "New chat" })).not.toBeInTheDocument();
        expect(within(panel).queryByRole("textbox")).not.toBeInTheDocument();
    });

    it("asks about the recipe on its page, from the cache only", async () => {
        const { client } = renderWidget("/recipe/r1");
        client.setQueryData(["recipe", "r1"], { id: "r1", name: "Koshari" });
        const panel = await openPanel();

        expect(within(panel).getByRole("heading", { name: "Ask about Koshari" })).toBeInTheDocument();
        expect(within(panel).getByRole("button", { name: "Find me something similar to Koshari" })).toBeInTheDocument();
    });
});

describe("AssistantWidget: which conversation (FD-044)", () => {
    it("remembers a new chat for this tab, across closing and a remount", async () => {
        vi.mocked(services.sendMessage).mockResolvedValue({ reply: "Try a frittata.", sessionId: "s9" });
        vi.mocked(services.fetchSession).mockResolvedValue(detail("s9", "Eggs for dinner"));
        const first = renderWidget();
        const panel = await openPanel();

        await userEvent.type(within(panel).getByRole("textbox", { name: "Message the assistant" }), "Eggs for dinner{Enter}");
        expect(await within(panel).findByText("Try a frittata.")).toBeInTheDocument();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBe("s9");
        expect(within(panel).getByRole("heading", { name: "Eggs for dinner" })).toBeInTheDocument();
        first.unmount();

        // A reload: the panel starts closed, and opens on the same chat.
        renderWidget("/search");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        const again = await openPanel();
        expect(await within(again).findByText("Here’s an idea.")).toBeInTheDocument();
        expect(services.fetchSession).toHaveBeenCalledWith("s9");
    });

    it("New chat forgets it", async () => {
        sessionStorage.setItem(STORAGE_KEY, "s9");
        vi.mocked(services.fetchSession).mockResolvedValue(detail("s9", "Eggs for dinner"));
        renderWidget();
        const panel = await openPanel();
        await within(panel).findByText("Here’s an idea.");

        await userEvent.click(within(panel).getByRole("button", { name: "New chat" }));

        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(await within(panel).findByRole("heading", { name: "What are we cooking today?" })).toBeInTheDocument();
    });

    it("Open full page goes to the same chat and the widget steps aside", async () => {
        sessionStorage.setItem(STORAGE_KEY, "s9");
        vi.mocked(services.fetchSession).mockResolvedValue(detail("s9", "Eggs for dinner"));
        renderWidget("/favorites");
        const panel = await openPanel();

        await userEvent.click(within(panel).getByRole("button", { name: "Open full page" }));

        expect(screen.getByTestId("where")).toHaveTextContent("/assistant/s9");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /the assistant$/ })).not.toBeInTheDocument();
    });

    it("starts a new chat when the stored one is gone", async () => {
        sessionStorage.setItem(STORAGE_KEY, "gone");
        const { axiosError } = await import("@/test/axios");
        vi.mocked(services.fetchSession).mockRejectedValue(axiosError(404, { message: "Session not found" }));
        renderWidget();
        const panel = await openPanel();

        expect(await within(panel).findByRole("heading", { name: "What are we cooking today?" })).toBeInTheDocument();
        expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    });
});

describe("AssistantWidget: mobile", () => {
    it("opens a full-screen sheet and stops the page from scrolling until it closes", async () => {
        setWideScreen(false);
        renderWidget();
        const sheet = await openPanel();

        expect(sheet).toHaveAttribute("aria-modal", "true");
        expect(document.documentElement.style.overflow).toBe("hidden");

        await userEvent.click(within(sheet).getByRole("button", { name: "Close" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(document.documentElement.style.overflow).toBe("");
    });
});
