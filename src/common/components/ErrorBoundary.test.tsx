// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

function Bomb(): JSX.Element {
    throw new Error("boom");
}

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe("ErrorBoundary", () => {
    it("hands the error to the fallback, and clears it when resetKey changes", () => {
        const at = (key: string, child: JSX.Element) => (
            <ErrorBoundary resetKey={key} fallback={(error) => <p>caught {(error as Error).message}</p>}>{child}</ErrorBoundary>
        );
        const { rerender } = render(at("/a", <Bomb />));
        expect(screen.getByText("caught boom")).toBeInTheDocument();

        rerender(at("/b", <p>fine</p>));
        expect(screen.getByText("fine")).toBeInTheDocument();
    });

    it("lets an extra disappear without taking the page with it", () => {
        render(
            <>
                <p>the page</p>
                <ErrorBoundary fallback={() => null}><Bomb /></ErrorBoundary>
            </>,
        );
        expect(screen.getByText("the page")).toBeInTheDocument();
    });
});
