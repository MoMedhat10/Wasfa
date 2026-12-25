// @vitest-environment jsdom
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, closeAll } from "@heroui/toast";
import { afterEach, describe, expect, it, vi } from "vitest";
import { addToast, ToastCard } from "./toast";

afterEach(() => act(() => closeAll()));

describe("addToast", () => {
    it("shows the title, description and end content", async () => {
        render(<ToastProvider disableAnimation />);
        act(() => {
            addToast({ title: "Added 3", description: "On your list", color: "success", endContent: <a href="/shopping-list">View list</a> });
        });
        expect(await screen.findByText("Added 3")).toBeInTheDocument();
        expect(screen.getByText("On your list")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "View list" })).toBeInTheDocument();
    });

    it("closes from its button", async () => {
        const onClose = vi.fn();
        render(<ToastProvider disableAnimation />);
        act(() => {
            addToast({ title: "Oops", color: "danger", onClose });
        });
        await screen.findByText("Oops");
        await userEvent.click(screen.getByRole("button", { name: /close/i }));
        await waitFor(() => expect(onClose).toHaveBeenCalled());
    });
});

describe("ToastCard", () => {
    it("keeps the live region when there is nothing to say", () => {
        const { rerender } = render(<ToastCard text={null} action={<button>Undo</button>} />);
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
        rerender(<ToastCard text="Removed Koshari" action={<button>Undo</button>} />);
        expect(screen.getByRole("status")).toHaveTextContent("Removed Koshari");
        expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    });
});
