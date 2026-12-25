import { useCallback, useEffect, useRef, useState } from "react";
import { addToast } from "@/common/lib/toast";
import useAgentQuota from "../hooks/useAgentQuota";
import useDecideAction from "../hooks/useDecideAction";
import useSendMessage from "../hooks/useSendMessage";
import useSession from "../hooks/useSession";
import useStickToBottom from "../hooks/useStickToBottom";
import { agentErrorText } from "../utils/errorText";
import { agentLimitOf, isSessionNotFound } from "../utils/errors";
import { Decision, threadItems } from "../utils/pending";
import { messagesLine } from "../utils/quota";
import AgentLimitReached from "./AgentLimitReached";
import Composer from "./Composer";
import EmptyState from "./EmptyState";
import PendingActionCard from "./PendingActionCard";
import QuotaMeter from "./QuotaMeter";
import { PILL } from "./styles";
import Thread from "./Thread";
import ThreadSkeleton from "./ThreadSkeleton";

export interface ConversationProps {
    /** Undefined for a new chat. The caller keys this component by it. */
    sessionId?: string;
    /** A new chat got its id (its cache is already filled). The page follows it; the widget stores it (FD-045). */
    onSessionCreated: (id: string) => void;
    /** The conversation is gone or isn't this user's. */
    onNotFound: () => void;
    suggestions?: readonly string[];
    /** The empty state's heading instead of the greeting (the widget on a recipe page). */
    emptyHeading?: string;
    /** A link in a reply was followed: the widget closes its sheet on mobile (FD-047). */
    onNavigate?: () => void;
    /** "widget": tighter spacing and a shorter composer (FD-045). */
    variant?: "page" | "widget";
}

/** Approving or rejecting failed: a toast (FD-029, FD-034). A missing conversation is handled by onNotFound. */
function decideFailed(err: unknown) {
    if (isSessionNotFound(err)) return;
    const error = agentErrorText(err, "decide");
    if (error) addToast({ title: "Assistant", description: error.text, color: error.tone });
}

const UNSAVED_NOTE = "This conversation couldn’t be saved, so it won’t appear in your history.";

/** One conversation: its messages, the reply on the way, the approval card, and the composer or limit panel (steps 3, 5 and 6). */
export default function Conversation({
    sessionId,
    onSessionCreated,
    onNotFound,
    suggestions,
    emptyHeading,
    onNavigate,
    variant = "page",
}: ConversationProps) {
    const compact = variant === "widget";
    const session = useSession(sessionId);
    const { send, pending, isSending, failedText, error, unsaved, reset } = useSendMessage({ sessionId, onSessionCreated });
    const { data: quota, refetch: refetchQuota } = useAgentQuota();
    // A new chat has no id yet, and so no card: its decide key is never used.
    const { decide, isDeciding, decidingApprove, error: decideError } = useDecideAction(sessionId ?? "");
    const [decisions, setDecisions] = useState<Decision[]>([]);

    const scrollRef = useRef<HTMLDivElement>(null);
    const saved = session.data?.messages ?? [];
    const messages = [...saved, ...unsaved];
    const pendingAction = session.data?.pendingAction ?? null;
    const items = threadItems(messages, decisions, pendingAction);
    const loading = !!sessionId && session.isPending;
    const loadFailed = !!sessionId && session.isError;
    const { scrollToBottom } = useStickToBottom(scrollRef, {
        contentKey: `${items.length}:${pending ?? ""}:${isSending}:${isDeciding}:${pendingAction?.id ?? ""}`,
        ready: !loading && !loadFailed,
    });

    // Loading, sending to, or deciding in a conversation that no longer exists.
    const notFound = isSessionNotFound(session.error) || isSessionNotFound(error) || isSessionNotFound(decideError);
    useEffect(() => {
        if (sessionId && notFound) onNotFound();
    }, [sessionId, notFound, onNotFound]);

    const onSend = (text: string) => {
        send(text);
        // The user's own message always scrolls into view.
        requestAnimationFrame(() => scrollToBottom());
    };

    const onDecide = (approve: boolean) => {
        if (!pendingAction) return;
        const action = pendingAction;
        // The note goes after the messages the user saw when deciding, before the reply.
        const afterIndex = saved.length;
        decide(action.id, approve, {
            onSuccess: () => setDecisions((d) => [...d, { actionId: action.id, approve, summary: action.summary, afterIndex }]),
            onError: decideFailed,
        });
    };

    const card = pendingAction && (
        <PendingActionCard
            key={pendingAction.id}
            action={pendingAction}
            onDecide={onDecide}
            deciding={isDeciding}
            decidingApprove={decidingApprove}
            blocked={isSending}
        />
    );

    const isEmpty = !sessionId && messages.length === 0 && pending === undefined;
    // Admins have no limit (remaining: null), so they never see the panel.
    const atLimit = quota?.remaining === 0;
    const sendError = error && !notFound ? agentErrorText(error, "send") : null;
    const loadError = loadFailed && !notFound ? agentErrorText(session.error, "load") : null;
    const onReset = useCallback(() => void refetchQuota(), [refetchQuota]);

    let body;
    if (loading) body = <ThreadSkeleton />;
    else if (loadError) {
        body = (
            <div role="alert" className="flex flex-col items-start gap-3 pt-10">
                <p className="font-display text-[26px] leading-tight text-ink">Couldn’t load this conversation</p>
                <p className="text-body text-ink-muted">{loadError.text}</p>
                {loadError.retry && (
                    <button type="button" onClick={() => session.refetch()} className={PILL}>
                        Try again
                    </button>
                )}
            </div>
        );
    } else if (isEmpty) {
        body = <EmptyState onPick={onSend} disabled={isSending} suggestions={suggestions} heading={emptyHeading} compact={compact} />;
    } else body = <Thread items={items} card={card} pending={pending} isThinking={isSending || isDeciding} onNavigate={onNavigate} />;

    return (
        <section aria-label="Assistant" className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <div className={`mx-auto flex w-full max-w-[760px] flex-col ${compact ? "px-3 py-4" : "px-4 py-6"}`}>{body}</div>
            </div>
            {atLimit && quota ? (
                <AgentLimitReached quota={quota} justHit={!!agentLimitOf(error)} onReset={onReset} />
            ) : (
                <Composer
                    onSend={onSend}
                    isSending={isSending || isDeciding}
                    failedText={failedText}
                    failure={error}
                    error={sendError}
                    onClearError={reset}
                    meter={quota && messagesLine(quota) ? <QuotaMeter quota={quota} /> : undefined}
                    note={unsaved.length > 0 ? UNSAVED_NOTE : undefined}
                    compact={compact}
                />
            )}
        </section>
    );
}
