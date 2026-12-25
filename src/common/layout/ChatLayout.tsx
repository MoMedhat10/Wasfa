import { Outlet } from "react-router-dom";
import PageBoundary from "@/common/components/PageBoundary";
import AssistantPageSkeleton from "@/features/assistant/components/AssistantPageSkeleton";

/**
 * Full-height pages with their own scrolling area (the assistant), FD-013.
 * The window never scrolls. The page brings its own header and <main> (FD-053), so the site header isn't shown here.
 */
export default function ChatLayout() {
    return (
        <div className="flex h-dvh flex-col overflow-hidden">
            <PageBoundary fallback={<AssistantPageSkeleton />}>
                <Outlet />
            </PageBoundary>
        </div>
    );
}
