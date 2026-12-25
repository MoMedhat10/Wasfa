// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageLoadError } from "../lib/lazyPage";
import ErrorScreen from "./ErrorScreen";

beforeEach(() => {
    vi.stubEnv("VITE_SUPPORT_EMAIL", "help@wasfa.test");
    window.history.replaceState(null, "", "/plans");
});
afterEach(() => vi.unstubAllEnvs());

describe("ErrorScreen", () => {
    it("owns up to a crash, offers the ways out, and keeps the technical error to itself", () => {
        render(<ErrorScreen error={new TypeError("x is undefined")} />);
        expect(screen.getByRole("alert")).toHaveTextContent("Something boiled over.");
        expect(screen.getByRole("alert")).toHaveTextContent("It’s our fault, not yours.");
        expect(screen.getByRole("button", { name: "Reload the page" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
        expect(screen.getByRole("link", { name: "Tell us what happened" }).getAttribute("href")).toMatch(/^mailto:help@wasfa\.test\?/);
        expect(screen.queryByText(/x is undefined/)).not.toBeInTheDocument();
    });

    it("blames the connection when the page's code didn't load", () => {
        render(<ErrorScreen error={new PageLoadError("gone")} />);
        expect(screen.getByRole("alert")).toHaveTextContent("Couldn’t load this page.");
        expect(screen.getByRole("alert")).toHaveTextContent("Check your connection");
    });

    it("leaves out home when already there, and the email when there is no address", () => {
        vi.stubEnv("VITE_SUPPORT_EMAIL", "");
        window.history.replaceState(null, "", "/");
        render(<ErrorScreen error={new Error()} fullScreen />);
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Reload the page" })).toBeInTheDocument();
    });
});
