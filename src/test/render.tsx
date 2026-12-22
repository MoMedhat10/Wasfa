import { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HeroUIProvider } from "@heroui/system";
import useAuthStore from "@/features/auth/store/auth";

const base64Url = (value: object) =>
    btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

/** An unsigned JWT that jwtDecode accepts: enough for code that reads `_id` and `isAdmin`. */
export const fakeToken = (userId: string, isAdmin = false) =>
    [
        base64Url({ alg: "none", typ: "JWT" }),
        base64Url({ _id: userId, isAdmin, isBanned: false, iat: 0, exp: 4_102_444_800 }),
        "signature",
    ].join(".");

interface RenderOptions {
    /** The URL the MemoryRouter starts at. */
    route?: string;
    /** The signed-in user; null renders as a guest. */
    userId?: string | null;
    isAdmin?: boolean;
}

/** Renders `ui` with the app's providers (FD-049) and returns the QueryClient so a test can read the cache. */
export function renderWithProviders(ui: ReactElement, { route = "/", userId = "u1", isAdmin = false }: RenderOptions = {}) {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    useAuthStore.setState({ accessToken: userId ? fakeToken(userId, isAdmin) : null });

    // A wrapper (not a wrapped element), so `rerender` keeps the providers and the router's history.
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>
            <HeroUIProvider>
                <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
            </HeroUIProvider>
        </QueryClientProvider>
    );

    return { client, ...render(ui, { wrapper }) };
}
