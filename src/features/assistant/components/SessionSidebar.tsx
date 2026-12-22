import { forwardRef, useEffect, useRef } from "react";
import SessionList from "./SessionList";

interface Props {
    id: string;
    activeId?: string;
    /** Hidden from lg up by the header's toggle (FD-054). */
    collapsed: boolean;
}

/** The conversation list beside the chat, from `lg` up (FD-041). Below that, SessionDrawer shows the same list. */
const SessionSidebar = forwardRef<HTMLDivElement, Props>(function SessionSidebar({ id, activeId, collapsed }, ref) {
    const innerRef = useRef<HTMLDivElement>(null);

    // Collapsed: out of the tab order and the accessibility tree. React 18 has no boolean `inert`, so set the attribute directly.
    useEffect(() => {
        innerRef.current?.toggleAttribute("inert", collapsed);
    }, [collapsed]);

    return (
        // A div, not <aside>: it sits inside <main>, and the list is already a named <nav> landmark.
        <div
            ref={ref}
            id={id}
            aria-hidden={collapsed || undefined}
            className={`hidden min-h-0 overflow-hidden lg:flex ${collapsed ? "" : "border-r border-line"}`}
        >
            {/* Fixed width, so the list doesn't reflow while the column slides. */}
            <div ref={innerRef} className="flex min-h-0 w-[280px] flex-none flex-col px-3 py-4">
                <SessionList activeId={activeId} />
            </div>
        </div>
    );
});

export default SessionSidebar;
