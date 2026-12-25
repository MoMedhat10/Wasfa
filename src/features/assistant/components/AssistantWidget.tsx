import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { addToast } from "@/common/lib/toast";
import useMediaQuery from "@/common/hooks/useMediaQuery";
import { assistantEnabled } from "../flag";
import { useAssistantViewer } from "../hooks/keys";
import { isWidgetRoute } from "../utils/widgetRoutes";
import { readWidgetSession, writeWidgetSession } from "../utils/widgetSession";
import LauncherButton from "./LauncherButton";

// The panel (and the Markdown renderer) download on the first open, not with the page (FD-043).
const loadPanel = () => import("./AssistantPanel");
// Pure: when the switch is off, App never renders this module, so the build can drop it along with the panel's chunk (FD-051).
const AssistantPanel = /* @__PURE__ */ lazy(loadPanel);

const storedSession = (userId: string | null) => (userId ? (readWidgetSession(userId) ?? undefined) : undefined);

function Widget() {
    const { pathname } = useLocation();
    const { userId } = useAssistantViewer();
    const isDesktop = useMediaQuery("(min-width: 640px)");
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const launcherRef = useRef<HTMLButtonElement>(null);
    const panelId = useId();
    const visible = isWidgetRoute(pathname);
    const visibleRef = useRef(visible);
    visibleRef.current = visible;

    // The widget's conversation lives here, not in the panel: a reply that arrives after the panel closed must still be remembered (FD-044).
    const [sessionId, setSessionId] = useState(() => storedSession(userId));
    const [sessionOwner, setSessionOwner] = useState(userId);
    if (sessionOwner !== userId) {
        // Signed in, out, or as someone else: that user's own conversation for this tab.
        setSessionOwner(userId);
        setSessionId(storedSession(userId));
    }
    const activeIdRef = useRef(sessionId);
    activeIdRef.current = sessionId;
    const userRef = useRef(userId);
    userRef.current = userId;

    const select = useCallback((id: string | undefined) => {
        if (userRef.current) writeWidgetSession(userRef.current, id ?? null);
        setSessionId(id);
    }, []);

    const onSessionCreated = useCallback(
        (id: string) => {
            // Follow the new chat only if the same user is still on a new chat (the page does the same, FD-016).
            if (userRef.current === userId && activeIdRef.current === undefined) select(id);
        },
        [userId, select],
    );
    const onNewChat = useCallback(() => select(undefined), [select]);
    const onNotFound = useCallback(() => {
        select(undefined);
        addToast({ title: "Assistant", description: "That conversation is gone. Starting a new one.", color: "warning" });
    }, [select]);

    // The open state isn't kept: leaving the widget's pages closes it (FD-047).
    useEffect(() => {
        if (!visible) setOpen(false);
    }, [visible]);

    const close = useCallback((returnFocus: boolean) => {
        setOpen(false);
        if (returnFocus) requestAnimationFrame(() => launcherRef.current?.focus());
    }, []);

    const toggle = () => {
        if (open) return setOpen(false);
        if (loading) return;
        setLoading(true);
        loadPanel()
            .then(
                () => visibleRef.current && setOpen(true),
                () =>
                    addToast({
                        title: "Assistant",
                        description: "Couldn’t open the assistant. Check your connection and try again.",
                        color: "danger",
                    }),
            )
            .finally(() => setLoading(false));
    };

    if (!visible) return null;

    return (
        <>
            <LauncherButton ref={launcherRef} open={open} loading={loading} onClick={toggle} controls={open ? panelId : undefined} />
            {open && (
                <Suspense fallback={null}>
                    <AssistantPanel
                        id={panelId}
                        isDesktop={isDesktop}
                        userId={userId}
                        sessionId={sessionId}
                        onSessionCreated={onSessionCreated}
                        onNewChat={onNewChat}
                        onNotFound={onNotFound}
                        onClose={close}
                    />
                </Suspense>
            )}
        </>
    );
}

/** The floating assistant on the main pages (FD-042). Mounted in App beside the ad popup; nothing when the switch is off (FD-051). */
export default function AssistantWidget() {
    return assistantEnabled ? <Widget /> : null;
}
