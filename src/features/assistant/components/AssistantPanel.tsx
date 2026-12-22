import { useCallback, useEffect, useRef } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { skipToken, useQuery } from "@tanstack/react-query";
import { Drawer, DrawerContent } from "@heroui/react";
import { lockScroll } from "@/common/lib/smoothScroll";
import { Recipe } from "@/common/types/Recipe";
import useSession from "../hooks/useSession";
import { widgetHeading, widgetSuggestions } from "../utils/widgetSuggestions";
import Conversation from "./Conversation";
import PanelHeader from "./PanelHeader";
import WidgetIntro from "./WidgetIntro";

export interface AssistantPanelProps {
    /** For the button's aria-controls. */
    id: string;
    /** sm and up: a panel beside the page; below: a full-screen sheet (FD-043). */
    isDesktop: boolean;
    userId: string | null;
    /** The widget's conversation (FD-044); undefined for a new chat. */
    sessionId?: string;
    onSessionCreated: (id: string) => void;
    onNewChat: () => void;
    onNotFound: () => void;
    /** `returnFocus`: put focus back on the button (closing from inside the desktop panel). */
    onClose: (returnFocus: boolean) => void;
}

/** The header and the conversation (or the guest intro): the same inside the panel and the sheet. */
function PanelBody({ userId, sessionId, onSessionCreated, onNewChat, onNotFound, onClose, isDesktop }: AssistantPanelProps) {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();

    // The recipe page has already loaded the recipe: read its name from the cache, never fetch it (FD-046).
    const recipeId = matchPath("/recipe/:id", pathname)?.params.id;
    // skipToken: subscribe to the cached entry without ever fetching it.
    const { data: recipe } = useQuery<Recipe>({ queryKey: ["recipe", recipeId], queryFn: skipToken });
    const { data: session } = useSession(sessionId);
    const title = (sessionId && session?.title) || "Assistant";
    // Stable, so the replies' memoized Markdown isn't re-rendered on every update (FD-052).
    const closeAfterLink = useCallback(() => onClose(false), [onClose]);

    const openFullPage = () => {
        navigate(sessionId ? `/assistant/${sessionId}` : "/assistant");
        onClose(false);
    };

    return (
        <>
            <PanelHeader
                title={title}
                onNewChat={userId ? onNewChat : undefined}
                onOpenFullPage={openFullPage}
                onClose={() => onClose(isDesktop)}
            />
            {userId ? (
                <Conversation
                    key={sessionId ?? "new"}
                    variant="widget"
                    sessionId={sessionId}
                    onSessionCreated={onSessionCreated}
                    onNotFound={onNotFound}
                    // On mobile the sheet covers the page a link opens (FD-047).
                    onNavigate={isDesktop ? undefined : closeAfterLink}
                    suggestions={widgetSuggestions(pathname, recipe?.name)}
                    emptyHeading={widgetHeading(pathname, recipe?.name)}
                />
            ) : (
                <WidgetIntro next={pathname + search} />
            )}
        </>
    );
}

/** The widget's panel, loaded on the first open (FD-043). */
export default function AssistantPanel(props: AssistantPanelProps) {
    const { id, isDesktop, onClose } = props;
    const panelRef = useRef<HTMLDivElement>(null);

    // Desktop: start in the message box (or the first control when there's none, e.g. at the limit or for guests).
    useEffect(() => {
        if (!isDesktop) return;
        const frame = requestAnimationFrame(() => {
            const root = panelRef.current;
            const target =
                root?.querySelector<HTMLElement>("textarea") ??
                root?.querySelector<HTMLElement>(":is(section, [data-widget-intro]) :is(a[href], button:not([disabled]))") ??
                root;
            target?.focus();
        });
        return () => cancelAnimationFrame(frame);
    }, [isDesktop]);

    // Mobile: the page (and the home page's Lenis) mustn't scroll under the sheet.
    useEffect(() => {
        if (isDesktop) return;
        lockScroll(true);
        return () => lockScroll(false);
    }, [isDesktop]);

    if (isDesktop) {
        return (
            <div
                ref={panelRef}
                id={id}
                role="dialog"
                aria-modal="false"
                aria-label="Wasfa assistant"
                tabIndex={-1}
                // The home page's Lenis would otherwise take the mouse wheel (FD-043).
                data-lenis-prevent=""
                onKeyDown={(e) => {
                    if (e.key !== "Escape" || e.defaultPrevented) return;
                    e.stopPropagation();
                    onClose(true);
                }}
                className="fixed bottom-20 end-4 z-40 flex h-[min(600px,calc(100dvh-120px))] w-[380px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-[20px] border border-line bg-canvas shadow-[0_16px_48px_rgba(50,42,37,.18)] outline-none print:hidden"
            >
                <div data-panel-body="" className="flex min-h-0 flex-1 flex-col">
                    <PanelBody {...props} />
                </div>
            </div>
        );
    }

    // HeroUI traps focus, closes on Esc and gives focus back to the button.
    return (
        <Drawer
            isOpen
            onOpenChange={(open) => !open && onClose(false)}
            placement="bottom"
            size="full"
            hideCloseButton
            classNames={{ base: "bg-canvas print:hidden" }}
        >
            <DrawerContent aria-label="Wasfa assistant">
                {() => (
                    <div id={id} data-lenis-prevent="" data-panel-body="" className="flex h-full min-h-0 flex-col">
                        <PanelBody {...props} />
                    </div>
                )}
            </DrawerContent>
        </Drawer>
    );
}
