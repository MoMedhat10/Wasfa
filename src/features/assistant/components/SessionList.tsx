import { useEffect, useRef, useState } from "react";
import useSessions from "../hooks/useSessions";
import { groupSessions } from "../utils/sessions";
import SessionItem from "./SessionItem";
import { PILL } from "./styles";

interface Props {
    /** The conversation open on the page. */
    activeId?: string;
    /** A conversation was picked (the mobile drawer closes). */
    onPick?: () => void;
}

/** The user's conversations, grouped by day, with Load more and its own states (FD-039, FD-040). Shared by the sidebar and the drawer. */
export default function SessionList({ activeId, onPick }: Props) {
    const { sessions, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useSessions();
    const listRef = useRef<HTMLElement>(null);
    const [announcement, setAnnouncement] = useState("");

    // When "Load more" disappears (the last page), focus the first conversation it loaded.
    const loadedBefore = useRef<number | null>(null);
    useEffect(() => {
        if (isFetchingNextPage || loadedBefore.current === null) return;
        const first = loadedBefore.current;
        loadedBefore.current = null;
        if (hasNextPage) return;
        listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-session-link]")[first]?.focus();
    }, [isFetchingNextPage, hasNextPage]);

    const loadMore = () => {
        loadedBefore.current = sessions.length;
        fetchNextPage();
    };

    let content;
    if (isPending) {
        content = (
            <div role="status" aria-label="Loading your chats" className="flex flex-col gap-1.5">
                {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className="h-9 animate-pulse rounded-[14px] bg-surface-muted motion-reduce:animate-none" />
                ))}
            </div>
        );
    } else if (isError) {
        content = (
            <div className="flex flex-col items-start gap-2 px-2 text-sm text-ink-muted">
                <span>Couldn’t load your chats.</span>
                <button type="button" onClick={() => refetch()} className={PILL}>
                    Try again
                </button>
            </div>
        );
    } else if (sessions.length === 0) {
        content = <p className="px-2 text-sm text-ink-muted">Your chats will show up here.</p>;
    } else {
        content = (
            <>
                {groupSessions(sessions, new Date()).map((group) => (
                    <div key={group.label} className="flex flex-col gap-0.5">
                        <h2 className="px-3 pb-1 pt-3 text-eyebrow uppercase tracking-[0.12em] text-ink-subtle first:pt-0">{group.label}</h2>
                        <ul className="flex flex-col gap-0.5">
                            {group.sessions.map((session) => (
                                <li key={session.id} data-session-item="">
                                    <SessionItem
                                        session={session}
                                        active={session.id === activeId}
                                        onPick={onPick}
                                        onDeleted={() => setAnnouncement("Chat deleted")}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
                {hasNextPage && (
                    <button
                        type="button"
                        onClick={loadMore}
                        disabled={isFetchingNextPage}
                        aria-busy={isFetchingNextPage || undefined}
                        className={`${PILL} mt-3 self-start`}
                    >
                        {isFetchingNextPage ? "Loading…" : "Load more"}
                    </button>
                )}
            </>
        );
    }

    return (
        <nav ref={listRef} aria-label="Conversations" className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            {content}
            <span role="status" className="sr-only">
                {announcement}
            </span>
        </nav>
    );
}
