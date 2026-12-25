import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { addToast } from "@/common/lib/toast";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import useMediaQuery from "@/common/hooks/useMediaQuery";
import AssistantHeader from "../components/AssistantHeader";
import AssistantIntro from "../components/AssistantIntro";
import Conversation from "../components/Conversation";
import SessionDrawer from "../components/SessionDrawer";
import SessionSidebar from "../components/SessionSidebar";
import { useAssistantViewer } from "../hooks/keys";
import useSidebarCollapsed from "../hooks/useSidebarCollapsed";

/** /assistant (a new chat) and /assistant/:sessionId, under the page's own header (FD-053). Guests see the intro (FD-014). */
export default function AssistantPage() {
    useDocumentMeta({ title: "Assistant" });
    const { sessionId } = useParams();
    const { userId } = useAssistantViewer();
    const navigate = useNavigate();
    const [chatsOpen, setChatsOpen] = useState(false);
    const drawerId = useId();
    const sidebarId = useId();
    const { collapsed, toggle } = useSidebarCollapsed();
    // Tailwind's lg: the sidebar exists from here up; below, the drawer.
    const isWide = useMediaQuery("(min-width: 1024px)");
    const toggleId = useId();
    const sidebarRef = useRef<HTMLDivElement>(null);

    // Which conversation is open right now, read when a reply arrives later (FD-016).
    const activeIdRef = useRef(sessionId);
    activeIdRef.current = sessionId;

    const onSessionCreated = useCallback(
        (id: string) => {
            // Follow the new conversation only if the user is still on the new-chat view.
            if (activeIdRef.current === undefined) navigate(`/assistant/${id}`, { replace: true });
        },
        [navigate],
    );

    const onNotFound = useCallback(() => {
        addToast({ title: "Conversation not found", description: "It may have been deleted.", color: "warning" });
        navigate("/assistant", { replace: true });
    }, [navigate]);

    /** The header's toggle and ⌘/Ctrl+B: collapse or expand the sidebar (lg+), or open the drawer (FD-054). */
    const toggleChats = useCallback(() => {
        if (!isWide) {
            setChatsOpen(true);
            return;
        }
        // About to hide the list that holds focus: keep focus somewhere visible.
        if (!collapsed && sidebarRef.current?.contains(document.activeElement)) document.getElementById(toggleId)?.focus();
        toggle();
    }, [isWide, collapsed, toggle, toggleId]);

    useEffect(() => {
        if (!userId) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() !== "b" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
            // Firefox opens its bookmarks sidebar on Ctrl+B.
            e.preventDefault();
            toggleChats();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [userId, toggleChats]);

    return (
        <>
            <AssistantHeader
                signedIn={!!userId}
                sessionId={userId ? sessionId : undefined}
                isWide={isWide}
                collapsed={collapsed}
                chatsOpen={chatsOpen}
                onToggle={toggleChats}
                toggleId={toggleId}
                controls={isWide ? sidebarId : drawerId}
            />
            <main className="flex min-h-0 flex-1">
                {userId ? (
                    <div
                        className={`grid min-h-0 w-full flex-1 transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none ${
                            collapsed ? "lg:grid-cols-[0px_minmax(0,1fr)]" : "lg:grid-cols-[280px_minmax(0,1fr)]"
                        }`}
                    >
                        <SessionSidebar ref={sidebarRef} id={sidebarId} activeId={sessionId} collapsed={collapsed} />
                        <div className="flex min-h-0 min-w-0 flex-col">
                            <Conversation
                                key={sessionId ?? "new"}
                                sessionId={sessionId}
                                onSessionCreated={onSessionCreated}
                                onNotFound={onNotFound}
                            />
                        </div>
                    </div>
                ) : (
                    <AssistantIntro />
                )}
            </main>
            {userId && <SessionDrawer id={drawerId} isOpen={chatsOpen} onOpenChange={setChatsOpen} activeId={sessionId} />}
        </>
    );
}
