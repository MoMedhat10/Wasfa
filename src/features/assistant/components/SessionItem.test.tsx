// @vitest-environment jsdom
import { useEffect } from "react";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { axiosError } from "@/test/axios";
import { renderWithProviders } from "@/test/render";
import * as services from "../services";
import { assistantKeys } from "../hooks/keys";
import { SessionPage, SessionView } from "../types";
import SessionList from "./SessionList";

vi.mock("../services");

const now = new Date().toISOString();
const chat = (id: string, title: string): SessionView => ({ id, title, createdAt: now, lastMessageAt: now });
const page = (sessions: SessionView[], pageNo = 1, totalPages = 1): SessionPage => ({
    sessions,
    total: sessions.length,
    page: pageNo,
    limit: 20,
    totalPages,
});

/** A request that never answers: lets a test see the cache before any refetch replaces it. */
const never = () => new Promise<never>(() => {});

/** Shows where the router is, to check the redirect after deleting the open chat. */
function Where() {
    return <output data-testid="where">{useLocation().pathname}</output>;
}

/** A message to `id` that is still waiting for its reply (FD-038: Delete is off meanwhile). */
function SendingTo({ id }: { id: string }) {
    const { mutate } = useMutation({ mutationKey: assistantKeys("u1").send(id), mutationFn: never });
    useEffect(() => mutate(), [mutate]);
    return null;
}

const link = (name: string) => screen.getByRole("link", { name });

async function openMenu(title: string) {
    await userEvent.click(screen.getByRole("button", { name: `Options for ${title}` }));
    return screen.findByRole("menu");
}

async function startRename(title: string) {
    await userEvent.click(within(await openMenu(title)).getByRole("menuitem", { name: /Rename/ }));
    const input = await screen.findByRole("textbox", { name: "Rename conversation" });
    await waitFor(() => expect(input).toHaveFocus());
    return input;
}

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(services.fetchSessions).mockResolvedValueOnce(page([chat("s1", "Pasta ideas"), chat("s2", "Soup for tonight")]));
    // Refetches after a rename stay pending, so what the list shows comes from the cache updates alone.
    vi.mocked(services.fetchSessions).mockImplementation(never);
});

describe("SessionItem: rename", () => {
    it("Enter saves the tidied title, shows it right away, and puts focus back on the link", async () => {
        vi.mocked(services.renameSession).mockResolvedValue(chat("s1", "Weeknight pasta"));
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        const input = await startRename("Pasta ideas");
        await userEvent.clear(input);
        await userEvent.type(input, "  Weeknight   pasta {Enter}");

        expect(services.renameSession).toHaveBeenCalledWith("s1", "Weeknight pasta");
        await waitFor(() => expect(link("Weeknight pasta")).toHaveFocus());
    });

    it("Esc cancels without a request", async () => {
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        const input = await startRename("Pasta ideas");
        await userEvent.type(input, "Something else{Escape}");

        expect(services.renameSession).not.toHaveBeenCalled();
        await waitFor(() => expect(link("Pasta ideas")).toHaveFocus());
    });

    it("blur saves too, without moving focus back", async () => {
        vi.mocked(services.renameSession).mockResolvedValue(chat("s1", "Lasagne"));
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        const input = await startRename("Pasta ideas");
        await userEvent.clear(input);
        await userEvent.type(input, "Lasagne");
        await userEvent.click(document.body);

        expect(services.renameSession).toHaveBeenCalledWith("s1", "Lasagne");
        expect(await screen.findByRole("link", { name: "Lasagne" })).not.toHaveFocus();
    });

    it("an empty or unchanged title sends nothing", async () => {
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        let input = await startRename("Pasta ideas");
        await userEvent.clear(input);
        await userEvent.type(input, "   {Enter}");
        input = await startRename("Pasta ideas");
        await userEvent.type(input, "{Enter}");

        expect(services.renameSession).not.toHaveBeenCalled();
        expect(link("Pasta ideas")).toBeInTheDocument();
    });

    it("puts the old title back when the server refuses", async () => {
        vi.mocked(services.renameSession).mockRejectedValue(axiosError(500, { message: "Something went wrong" }));
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        const input = await startRename("Pasta ideas");
        await userEvent.clear(input);
        await userEvent.type(input, "Never mind{Enter}");

        expect(await screen.findByRole("link", { name: "Pasta ideas" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Never mind" })).not.toBeInTheDocument();
    });
});

describe("SessionItem: delete", () => {
    async function askToDelete(title: string) {
        await userEvent.click(within(await openMenu(title)).getByRole("menuitem", { name: /Delete/ }));
        const confirm = await screen.findByRole("group", { name: "Delete this chat?" });
        await waitFor(() => expect(within(confirm).getByRole("button", { name: "Keep" })).toHaveFocus());
        return confirm;
    }

    it("Keep goes back to the link without a request", async () => {
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        const confirm = await askToDelete("Pasta ideas");
        await userEvent.click(within(confirm).getByRole("button", { name: "Keep" }));

        expect(services.deleteSession).not.toHaveBeenCalled();
        await waitFor(() => expect(link("Pasta ideas")).toHaveFocus());
    });

    it("Delete removes the chat, announces it, and leaves it when it was open", async () => {
        vi.mocked(services.deleteSession).mockResolvedValue();
        renderWithProviders(
            <>
                <SessionList activeId="s1" />
                <Where />
            </>,
            { route: "/assistant/s1" },
        );
        await screen.findByRole("link", { name: "Pasta ideas" });

        const confirm = await askToDelete("Pasta ideas");
        await userEvent.click(within(confirm).getByRole("button", { name: "Delete" }));

        expect(services.deleteSession).toHaveBeenCalledWith("s1", expect.anything());
        await waitFor(() => expect(screen.queryByRole("link", { name: "Pasta ideas" })).not.toBeInTheDocument());
        expect(link("Soup for tonight")).toBeInTheDocument();
        expect(screen.getByText("Chat deleted")).toBeInTheDocument();
        expect(screen.getByTestId("where")).toHaveTextContent(/^\/assistant$/);
    });

    it("keeps the chat when the delete fails", async () => {
        vi.mocked(services.deleteSession).mockRejectedValue(axiosError(500, { message: "Something went wrong" }));
        renderWithProviders(<SessionList />);
        await screen.findByRole("link", { name: "Pasta ideas" });

        const confirm = await askToDelete("Pasta ideas");
        await userEvent.click(within(confirm).getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(link("Pasta ideas")).toHaveFocus());
        expect(screen.queryByText("Chat deleted")).not.toBeInTheDocument();
    });

    it("turns Delete off while that chat waits for a reply", async () => {
        renderWithProviders(
            <>
                <SessionList />
                <SendingTo id="s1" />
            </>,
        );
        await screen.findByRole("link", { name: "Pasta ideas" });

        const busyMenu = await openMenu("Pasta ideas");
        expect(within(busyMenu).getByRole("menuitem", { name: /Delete/ })).toHaveAttribute("aria-disabled", "true");
        expect(busyMenu).toHaveTextContent("Wait for the reply");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

        // The other chat isn't busy.
        const otherMenu = await openMenu("Soup for tonight");
        expect(within(otherMenu).getByRole("menuitem", { name: /Delete/ })).not.toHaveAttribute("aria-disabled", "true");
    });
});

describe("SessionList", () => {
    it("moves focus to the first chat Load more brought in", async () => {
        vi.mocked(services.fetchSessions).mockReset();
        vi.mocked(services.fetchSessions)
            .mockResolvedValueOnce(page([chat("s1", "Pasta ideas")], 1, 2))
            .mockResolvedValueOnce(page([chat("s2", "Soup for tonight")], 2, 2));
        renderWithProviders(<SessionList />);

        await userEvent.click(await screen.findByRole("button", { name: "Load more" }));

        await waitFor(() => expect(link("Soup for tonight")).toHaveFocus());
        expect(services.fetchSessions).toHaveBeenLastCalledWith(2);
        expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
    });

    it("says so when there are no chats yet", async () => {
        vi.mocked(services.fetchSessions).mockReset();
        vi.mocked(services.fetchSessions).mockResolvedValue(page([]));
        renderWithProviders(<SessionList />);
        expect(await screen.findByText("Your chats will show up here.")).toBeInTheDocument();
    });
});
