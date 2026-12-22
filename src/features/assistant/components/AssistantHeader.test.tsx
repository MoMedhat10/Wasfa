// @vitest-environment jsdom
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setWideScreen } from "@/test/media";
import { renderWithProviders } from "@/test/render";
import * as services from "../services";
import AssistantPage from "../pages/AssistantPage";

vi.mock("../services");
vi.mock("../flag", () => ({ assistantEnabled: true }));
// The account menu reuses the site header's entries; their user lookup and logout are faked here.
vi.mock("@/features/profile/hooks/useFetchUser", () => ({ useFetchUser: () => ({ user: undefined, isPending: false }) }));
const logout = vi.fn();
vi.mock("@/common/hooks/useLogout", () => ({ useLogout: () => [logout, false] }));

const now = new Date().toISOString();

function Where() {
    return <output data-testid="where">{useLocation().pathname}</output>;
}

const renderPage = (route = "/assistant", userId: string | null = "u1") =>
    renderWithProviders(
        <>
            <Routes>
                <Route path="/assistant/:sessionId?" element={<AssistantPage />} />
                <Route path="*" element={null} />
            </Routes>
            <Where />
        </>,
        { route, userId },
    );

const sidebarOf = (toggle: HTMLElement) => document.getElementById(toggle.getAttribute("aria-controls")!)!;

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(services.fetchAgentQuota).mockResolvedValue({ plan: "FREE", limit: 20, used: 1, remaining: 19, resetAt: now });
    vi.mocked(services.fetchSessions).mockResolvedValue({
        sessions: [{ id: "s1", title: "Eggs dinner", createdAt: now, lastMessageAt: now }],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
    });
    vi.mocked(services.fetchSession).mockResolvedValue({
        id: "s1",
        title: "Eggs dinner",
        createdAt: now,
        lastMessageAt: now,
        messages: [{ role: "user", content: "Eggs dinner" }],
        pendingAction: null,
    });
    setWideScreen(true);
});

describe("AssistantHeader: the sidebar toggle (FD-054)", () => {
    it("collapses the sidebar out of reach, and remembers it", async () => {
        const first = renderPage();
        const toggle = screen.getByRole("button", { name: "Hide chats" });
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        await screen.findByRole("link", { name: "Eggs dinner" });
        // Open: the header's left group lines up with the sidebar.
        const left = toggle.closest("[data-header-left]")!;
        expect(left).toHaveClass("lg:w-[280px]", "lg:border-r");

        await userEvent.click(toggle);

        // Collapsed: it shrinks to the toggle and logo (jsdom measures 0, hence the fallback), keeping its divider before the title.
        expect(left).not.toHaveClass("lg:w-[280px]");
        expect(left).toHaveClass("lg:w-fit", "lg:border-r");

        expect(screen.getByRole("button", { name: "Show chats" })).toHaveAttribute("aria-expanded", "false");
        const sidebar = sidebarOf(toggle);
        expect(sidebar).toHaveAttribute("aria-hidden", "true");
        expect(sidebar.firstElementChild).toHaveAttribute("inert");
        expect(localStorage.getItem("wasfa:assistant-sidebar")).toBe("collapsed");
        first.unmount();

        renderPage();
        expect(screen.getByRole("button", { name: "Show chats" })).toBeInTheDocument();
    });

    it("Ctrl+B toggles it, and focus inside the list moves to the toggle", async () => {
        renderPage();
        const link = await screen.findByRole("link", { name: "Eggs dinner" });
        link.focus();

        await userEvent.keyboard("{Control>}b{/Control}");

        const toggle = screen.getByRole("button", { name: "Show chats" });
        expect(toggle).toHaveFocus();
        await userEvent.keyboard("{Control>}b{/Control}");
        expect(screen.getByRole("button", { name: "Hide chats" })).toBeInTheDocument();
        expect(sidebarOf(toggle).firstElementChild).not.toHaveAttribute("inert");
    });

    it("opens the drawer on a narrow screen", async () => {
        setWideScreen(false);
        renderPage();
        const toggle = screen.getByRole("button", { name: "Open chats" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");

        await userEvent.click(toggle);

        const drawer = await screen.findByRole("dialog");
        expect(await within(drawer).findByRole("link", { name: "Eggs dinner" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Open chats", hidden: true })).toHaveAttribute("aria-expanded", "true");
        // Opening it doesn't collapse the desktop sidebar.
        expect(localStorage.getItem("wasfa:assistant-sidebar")).toBeNull();
    });
});

describe("AssistantHeader: title and menu (FD-053, FD-055)", () => {
    it("titles the page with the chat, or New chat", async () => {
        const first = renderPage("/assistant/s1");
        expect(await screen.findByRole("heading", { level: 1, name: "Eggs dinner" })).toBeInTheDocument();
        first.unmount();

        renderPage("/assistant");
        expect(screen.getByRole("heading", { level: 1, name: "New chat" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Wasfa home" })).toHaveAttribute("href", "/");
    });

    it("lists the rest of the site for a user, and navigates", async () => {
        renderPage();
        await userEvent.click(screen.getByRole("button", { name: "Menu" }));
        const menu = await screen.findByRole("menu", { name: "Menu" });

        const names = within(menu)
            .getAllByRole("menuitem")
            .map((item) => item.textContent);
        expect(names).toEqual(["Recipes", "Search", "Plans", "List", "About", "Profile", "Log out"]);

        await userEvent.click(within(menu).getByRole("menuitem", { name: "Search" }));
        expect(screen.getByTestId("where")).toHaveTextContent("/search");
    });

    it("logs out from the menu", async () => {
        renderPage();
        await userEvent.click(screen.getByRole("button", { name: "Menu" }));
        await userEvent.click(within(await screen.findByRole("menu")).getByRole("menuitem", { name: "Log out" }));
        expect(logout).toHaveBeenCalledOnce();
    });

    it("gives guests the logo and a sign-in menu, with no toggle or title", async () => {
        renderPage("/assistant", null);
        expect(screen.queryByRole("button", { name: /chats/ })).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 1, name: "Your kitchen assistant" })).toBeInTheDocument();
        expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

        await userEvent.click(screen.getByRole("button", { name: "Menu" }));
        const menu = await screen.findByRole("menu");
        expect(within(menu).getByRole("menuitem", { name: "Sign in" })).toBeInTheDocument();
        expect(within(menu).getByRole("menuitem", { name: "Get started" })).toBeInTheDocument();
        expect(within(menu).queryByRole("menuitem", { name: "Log out" })).not.toBeInTheDocument();
        await waitFor(() => expect(services.fetchSessions).not.toHaveBeenCalled());
    });
});
