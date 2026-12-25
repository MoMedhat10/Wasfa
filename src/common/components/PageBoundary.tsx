import { ReactNode, Suspense } from "react";
import { useLocation } from "react-router-dom";
import IngredientDots from "@/features/auth/components/ui/IngredientDots";
import ErrorBoundary from "./ErrorBoundary";
import ErrorScreen from "./ErrorScreen";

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

/** Goes around a layout's <Outlet />, so the layout stays put while a page loads or if it fails. Leaving the page clears the error. */
export default function PageBoundary({ children, fallback = <PageLoading /> }: { children: ReactNode; fallback?: ReactNode }) {
    const { pathname } = useLocation();
    return (
        <ErrorBoundary resetKey={pathname} fallback={(error) => <ErrorScreen error={error} />}>
            <Suspense fallback={fallback}>{children}</Suspense>
        </ErrorBoundary>
    );
}
