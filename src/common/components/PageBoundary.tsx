import { Component, ErrorInfo, ReactNode, Suspense } from "react";
import { useLocation } from "react-router-dom";
import IngredientDots from "@/features/auth/components/ui/IngredientDots";

/** While a page's code downloads. The dots wait 200ms, so a fast load shows nothing; the height keeps the footer down. */
function PageLoading() {
    return (
        <div role="status" className="flex min-h-[70vh] items-center justify-center">
            <span className="sr-only">Loading…</span>
            <span className="inline-flex scale-150 animate-[dots-in_.18s_var(--ease-out-soft)_.2s_both]">
                <IngredientDots tone="dark" />
            </span>
        </div>
    );
}

interface CatcherProps {
    pathname: string;
    children: ReactNode;
}

/** Error boundaries have to be classes. */
class PageErrorCatcher extends Component<CatcherProps, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("Page failed:", error, info.componentStack);
    }

    componentDidUpdate(prev: CatcherProps) {
        if (this.state.failed && prev.pathname !== this.props.pathname) this.setState({ failed: false });
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <div role="alert" className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center text-ink">
                <h1 className="m-0 font-display text-[clamp(28px,3.4vw,38px)] font-normal leading-tight">Couldn’t load this page</h1>
                <p className="m-0 max-w-[32em] text-body text-ink-muted">Check your connection, then reload to try again.</p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-2 cursor-pointer rounded-pill bg-ink px-5 py-2.5 text-sm text-canvas outline-none transition-colors hover:bg-primary focus-visible:shadow-focus"
                >
                    Reload
                </button>
            </div>
        );
    }
}

/** Goes around a layout's <Outlet />, so the layout stays put while a page loads or if it fails. Leaving the page clears the error. */
export default function PageBoundary({ children, fallback = <PageLoading /> }: { children: ReactNode; fallback?: ReactNode }) {
    const { pathname } = useLocation();
    return (
        <PageErrorCatcher pathname={pathname}>
            <Suspense fallback={fallback}>{children}</Suspense>
        </PageErrorCatcher>
    );
}
