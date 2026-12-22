import { readSidebarCollapsed } from "../utils/sidebarPref";
import ThreadSkeleton from "./ThreadSkeleton";

const BLOCK = "animate-pulse rounded-[3px] bg-ink/10 motion-reduce:animate-none";

/** Shown while the assistant page's code loads (FD-023): the header's shape, the sidebar's place (if open) and a few bubbles. */
export default function AssistantPageSkeleton() {
    const collapsed = readSidebarCollapsed();
    return (
        <>
            <div aria-hidden className="flex h-14 flex-none items-center gap-3 border-b border-line px-3">
                <span className={`size-8 rounded-full ${BLOCK}`} />
                <span className={`h-5 w-24 ${BLOCK}`} />
                <span className="flex-1" />
                <span className={`size-9 rounded-full ${BLOCK}`} />
            </div>
            <main className={`grid min-h-0 w-full flex-1 ${collapsed ? "" : "lg:grid-cols-[280px_minmax(0,1fr)]"}`}>
                {!collapsed && (
                    <div className="hidden flex-col gap-3 border-r border-line px-3 py-5 lg:flex">
                        <span className={`h-4 w-4/5 ${BLOCK}`} />
                        <span className={`h-4 w-3/5 ${BLOCK}`} />
                        <span className={`h-4 w-2/3 ${BLOCK}`} />
                    </div>
                )}
                <div className="mx-auto w-full max-w-[760px] px-4 py-6">
                    <ThreadSkeleton />
                </div>
            </main>
        </>
    );
}
