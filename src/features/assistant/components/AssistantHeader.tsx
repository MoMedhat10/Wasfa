import { CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "@heroui/react";
import { PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import WasfaLogo from "@/common/components/WasfaLogo";
import useSession from "../hooks/useSession";
import AccountMenu from "./AccountMenu";

interface Props {
    /** Guests get the logo and the menu only. */
    signedIn: boolean;
    sessionId?: string;
    /** lg and up: the toggle collapses the sidebar; below, it opens the drawer. */
    isWide: boolean;
    collapsed: boolean;
    chatsOpen: boolean;
    onToggle: () => void;
    /** The toggle's id, so the page can move focus to it (a ref through HeroUI's Tooltip warns in React 18). */
    toggleId: string;
    /** The sidebar's id (lg+) or the drawer's. */
    controls: string;
}

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const SHORTCUT = IS_MAC ? "⌘B" : "Ctrl+B";

const ICON_BUTTON =
    "grid size-9 flex-none cursor-pointer place-items-center rounded-full text-ink-muted outline-none transition-colors hover:bg-surface-muted hover:text-ink focus-visible:shadow-focus";
const TEXT_BUTTON =
    "inline-flex flex-none cursor-pointer items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm text-ink outline-none transition-colors hover:bg-surface-muted focus-visible:shadow-focus";

/** The assistant page's own top bar, in place of the site header (FD-053). */
export default function AssistantHeader({ signedIn, sessionId, isWide, collapsed, chatsOpen, onToggle, toggleId, controls }: Props) {
    // Same query as the thread, so this costs no request.
    const { data } = useSession(sessionId);
    const title = sessionId ? (data?.title ?? "") : "New chat";

    // The left group's width when the sidebar is collapsed: just the toggle and the logo. CSS can't animate to `auto`,
    // so it's measured, and re-measured when the logo's web font arrives or the screen crosses sm.
    const groupRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [fitWidth, setFitWidth] = useState(0);
    useLayoutEffect(() => {
        const group = groupRef.current;
        const content = contentRef.current;
        if (!group || !content) return;
        const measure = () => {
            const cs = getComputedStyle(group);
            const frame = ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"] as const;
            setFitWidth(Math.ceil(content.offsetWidth + frame.reduce((sum, k) => sum + (parseFloat(cs[k]) || 0), 0)));
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(content);
        return () => observer.disconnect();
    }, []);

    // lg+, signed in: as wide as the sidebar when it's open; just wide enough for the toggle and logo when it's collapsed,
    // so the title sits right after them. Always a divider. Guests (no sidebar) and small screens: fit the content.
    const width = !signedIn
        ? ""
        : !collapsed
          ? "lg:w-[280px]"
          : fitWidth > 0
            ? "lg:w-[var(--header-left)]"
            : "lg:w-fit";

    const label = isWide ? (collapsed ? "Show chats" : "Hide chats") : "Open chats";
    const Icon = isWide && !collapsed ? PanelLeftClose : PanelLeftOpen;

    return (
        <header className="flex h-14 flex-none items-center border-b border-line bg-canvas print:hidden">
            <div
                ref={groupRef}
                data-header-left=""
                style={{ "--header-left": `${fitWidth}px` } as CSSProperties}
                className={`flex h-full flex-none items-center overflow-hidden whitespace-nowrap px-3 transition-[width] duration-300 ease-out motion-reduce:transition-none ${width} ${
                    signedIn ? "lg:border-r lg:border-line" : ""
                }`}
            >
                <div ref={contentRef} className="inline-flex flex-none items-center gap-1.5">
                    {signedIn && (
                        <Tooltip content={`${label} · ${SHORTCUT}`} placement="bottom-start" delay={400} closeDelay={0}>
                            <button
                                id={toggleId}
                                type="button"
                                onClick={onToggle}
                                aria-label={label}
                                aria-expanded={isWide ? !collapsed : chatsOpen}
                                aria-controls={controls}
                                aria-keyshortcuts={IS_MAC ? "Meta+B" : "Control+B"}
                                className={ICON_BUTTON}
                            >
                                <Icon size={19} aria-hidden />
                            </button>
                        </Tooltip>
                    )}
                    <Link
                        to="/"
                        aria-label="Wasfa home"
                        className="hidden rounded-[8px] px-1 outline-none focus-visible:shadow-focus sm:inline-flex"
                    >
                        <WasfaLogo markSize={6} wordSize={18} />
                    </Link>
                </div>
            </div>

            <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
                {signedIn ? (
                    <h1 dir="auto" className="min-w-0 flex-1 truncate px-1 text-sm font-medium text-ink">
                        {title}
                    </h1>
                ) : (
                    <span className="flex-1" />
                )}
                {signedIn && (
                    <Link to="/assistant" aria-label="New chat" className={TEXT_BUTTON}>
                        <Plus size={17} aria-hidden />
                        <span className="hidden sm:inline">New chat</span>
                    </Link>
                )}
                <AccountMenu />
            </div>
        </header>
    );
}
