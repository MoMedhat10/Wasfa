// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MAX_MESSAGE_LENGTH } from "../constants";
import Composer, { COUNTER_FROM } from "./Composer";

const box = () => screen.getByRole("textbox", { name: "Message the assistant" });

describe("Composer", () => {
    it("sends with Enter and clears the box", async () => {
        const onSend = vi.fn();
        render(<Composer onSend={onSend} isSending={false} />);
        await userEvent.type(box(), "eggs and tomatoes{Enter}");
        expect(onSend).toHaveBeenCalledWith("eggs and tomatoes");
        expect(box()).toHaveValue("");
    });

    it("adds a new line with Shift+Enter", async () => {
        const onSend = vi.fn();
        render(<Composer onSend={onSend} isSending={false} />);
        await userEvent.type(box(), "line one{Shift>}{Enter}{/Shift}line two");
        expect(onSend).not.toHaveBeenCalled();
        expect(box()).toHaveValue("line one\nline two");
    });

    it("doesn't send the Enter that ends an IME composition", () => {
        const onSend = vi.fn();
        render(<Composer onSend={onSend} isSending={false} />);
        fireEvent.change(box(), { target: { value: "كشري" } });
        fireEvent.keyDown(box(), { key: "Enter", isComposing: true });
        fireEvent.keyDown(box(), { key: "Enter", keyCode: 229 });
        expect(onSend).not.toHaveBeenCalled();
        fireEvent.keyDown(box(), { key: "Enter" });
        expect(onSend).toHaveBeenCalledWith("كشري");
    });

    it("won't send blank text", async () => {
        const onSend = vi.fn();
        render(<Composer onSend={onSend} isSending={false} />);
        await userEvent.type(box(), "   {Enter}");
        expect(onSend).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
    });

    it("lets the user type while a reply is on the way, but not send", async () => {
        const onSend = vi.fn();
        render(<Composer onSend={onSend} isSending />);
        await userEvent.type(box(), "next question{Enter}");
        expect(box()).toHaveValue("next question");
        expect(onSend).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Waiting for the reply" })).toBeDisabled();
    });

    it("puts a failed message back, but never over new text", async () => {
        const { rerender } = render(<Composer onSend={vi.fn()} isSending={false} />);
        rerender(<Composer onSend={vi.fn()} isSending={false} failedText="first try" failure={new Error("1")} />);
        expect(box()).toHaveValue("first try");

        await userEvent.clear(box());
        await userEvent.type(box(), "something else");
        rerender(<Composer onSend={vi.fn()} isSending={false} failedText="second try" failure={new Error("2")} />);
        expect(box()).toHaveValue("something else");
    });

    it("puts the same text back after a second failure", async () => {
        const { rerender } = render(<Composer onSend={vi.fn()} isSending={false} failedText="hi" failure={new Error("1")} />);
        await userEvent.clear(box());
        rerender(<Composer onSend={vi.fn()} isSending={false} failedText="hi" failure={new Error("2")} />);
        expect(box()).toHaveValue("hi");
    });

    it("shows a send error as an alert, with Try again resending the text", async () => {
        const onSend = vi.fn();
        render(
            <Composer
                onSend={onSend}
                isSending={false}
                failedText="hello"
                failure={new Error("x")}
                error={{ text: "We couldn’t reach Wasfa.", tone: "danger", retry: true }}
            />,
        );
        expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t reach Wasfa.");
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(onSend).toHaveBeenCalledWith("hello");
    });

    it("offers no Try again when retrying can't help, and clears the error on edit", async () => {
        const onClearError = vi.fn();
        render(
            <Composer
                onSend={vi.fn()}
                isSending={false}
                error={{ text: "You just sent that.", tone: "warning", retry: false }}
                onClearError={onClearError}
            />,
        );
        expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
        await userEvent.type(box(), "x");
        expect(onClearError).toHaveBeenCalled();
    });

    it("shows the counter from 800 characters, and blocks sending past the limit", () => {
        const onSend = vi.fn();
        render(<Composer onSend={onSend} isSending={false} />);
        fireEvent.change(box(), { target: { value: "a".repeat(COUNTER_FROM - 1) } });
        expect(screen.queryByText(`${COUNTER_FROM - 1} / ${MAX_MESSAGE_LENGTH}`)).not.toBeInTheDocument();

        fireEvent.change(box(), { target: { value: "a".repeat(COUNTER_FROM) } });
        expect(screen.getByText(`${COUNTER_FROM} / ${MAX_MESSAGE_LENGTH}`)).toHaveClass("text-ink-subtle");
        expect(screen.getByText("200 characters left")).toBeInTheDocument();

        fireEvent.change(box(), { target: { value: "a".repeat(MAX_MESSAGE_LENGTH + 1) } });
        expect(screen.getByText(`${MAX_MESSAGE_LENGTH + 1} / ${MAX_MESSAGE_LENGTH}`)).toHaveClass("text-danger");
        expect(screen.getByText(`Over the ${MAX_MESSAGE_LENGTH}-character limit`)).toBeInTheDocument();
        expect(box()).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
        fireEvent.keyDown(box(), { key: "Enter" });
        expect(onSend).not.toHaveBeenCalled();
    });

    it("counts the cleaned text, like the server", () => {
        render(<Composer onSend={vi.fn()} isSending={false} />);
        fireEvent.change(box(), { target: { value: `${"a".repeat(MAX_MESSAGE_LENGTH)}\n\n\n\n   ` } });
        expect(screen.getByText(`${MAX_MESSAGE_LENGTH} / ${MAX_MESSAGE_LENGTH}`)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
    });
});
