// @vitest-environment jsdom
import { lazy } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PageLoadError } from "../lib/lazyPage";
import PageBoundary from "./PageBoundary";

const renderAt = (Broken: React.ComponentType) =>
    render(
        <MemoryRouter initialEntries={["/broken"]}>
            <Link to="/fine">Elsewhere</Link>
            <Routes>
                <Route element={<PageBoundary><Outlet /></PageBoundary>}>
                    <Route path="/broken" element={<Broken />} />
                    <Route path="/fine" element={<p>All good</p>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    );

afterEach(() => vi.restoreAllMocks());

describe("PageBoundary", () => {
    it("says it's loading while the page's code downloads", () => {
        renderAt(lazy(() => new Promise<never>(() => {})));
        expect(screen.getByRole("status")).toHaveTextContent("Loading…");
    });

    it("shows an error with a way out, and clears it on another page", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        renderAt(lazy(() => Promise.reject(new PageLoadError("gone"))));
        expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t load this page");
        expect(screen.getByRole("button", { name: "Reload the page" })).toBeInTheDocument();

        await userEvent.click(screen.getByRole("link", { name: "Elsewhere" }));
        expect(screen.getByText("All good")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
