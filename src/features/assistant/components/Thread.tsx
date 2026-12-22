import { ReactNode } from "react";
import { ThreadItem } from "../utils/pending";
import DecisionNote from "./DecisionNote";
import MessageBubble from "./MessageBubble";
import ThinkingBubble from "./ThinkingBubble";

interface Props {
    /** Messages and decision notes, oldest first (see threadItems). */
    items: ThreadItem[];
    /** The approval card, when the assistant is waiting on one (step 5). */
    card?: ReactNode;
    /** The user's message while its reply is on the way. */
    pending?: string;
    isThinking: boolean;
    onNavigate?: () => void;
}

/** The conversation, oldest first. A live log, so screen readers announce new replies and cards. */
export default function Thread({ items, card, pending, isThinking, onNavigate }: Props) {
    return (
        <div role="log" aria-live="polite" aria-label="Conversation" className="flex flex-col gap-4">
            {items.map((item) =>
                item.type === "message" ? (
                    <MessageBubble key={`m${item.index}`} {...item.message} onNavigate={onNavigate} />
                ) : (
                    <DecisionNote key={`d${item.decision.actionId}`} approve={item.decision.approve} summary={item.decision.summary} />
                ),
            )}
            {card}
            {pending !== undefined && <MessageBubble role="user" content={pending} />}
            {isThinking && <ThinkingBubble />}
        </div>
    );
}
