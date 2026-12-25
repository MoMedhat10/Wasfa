// @vitest-environment jsdom
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import Header from "./Header";

vi.mock("@/features/profile/hooks/useFetchUser", () => ({ useFetchUser: () => ({ user: { username: "mona" }, isPending: false }) }));
const logout = vi.fn();
vi.mock("@/common/hooks/useLogout", () => ({ useLogout: () => [logout, false] }));

const Where = () => <output data-testid="where">{useLocation().pathname}</output>;
const renderHeader = (options: Parameters<typeof renderWithProviders>[1] = {}) => renderWithProviders(<><Header /><Where /></>, options);

const openMenu = async () => {
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    return screen.findByRole("menu", { name: "Account" });
};
const namesIn = (menu: HTMLElement) => within(menu).getAllByRole("menuitem").map((item) => item.textContent);

beforeEach(() => logout.mockReset());

describe("AccountDropdown", () => {
    it("shows the user's initial, and goes to their profile", async () => {
        renderHeader();
        expect(screen.getByRole("button", { name: "Account" })).toHaveTextContent("M");
        const menu = await openMenu();
        expect(namesIn(menu)).toEqual(["Profile", "Log out"]);

        await userEvent.click(within(menu).getByRole("menuitem", { name: "Profile" }));
        expect(screen.getByTestId("where")).toHaveTextContent("/profile");
    });

    it("gives an admin the dashboard", async () => {
        renderHeader({ isAdmin: true });
        const menu = await openMenu();
        expect(namesIn(menu)).toEqual(["Dashboard", "Log out"]);

        await userEvent.click(within(menu).getByRole("menuitem", { name: "Dashboard" }));
        expect(screen.getByTestId("where")).toHaveTextContent("/admin");
    });

    it("logs out", async () => {
        renderHeader();
        await userEvent.click(within(await openMenu()).getByRole("menuitem", { name: "Log out" }));
        expect(logout).toHaveBeenCalledOnce();
    });

    it("isn't there for guests", () => {
        renderHeader({ userId: null });
        expect(screen.queryByRole("button", { name: "Account" })).not.toBeInTheDocument();
        expect(screen.getAllByRole("link", { name: "Sign in" }).length).toBeGreaterThan(0);
    });
});
