import { ChatMessage } from "../types";
import MessageContent from "./MessageContent";

/**
 * One message. The user's sits on the right in ink, as plain text (their asterisks stay asterisks);
 * the assistant's sits on the left on paper, rendered from Markdown (FD-019).
 */
export default function MessageBubble({ role, content, onNavigate }: ChatMessage & { onNavigate?: () => void }) {
    if (role === "user") {
        return (
            <div className="flex justify-end">
                <p
                    dir="auto"
                    className="max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] rounded-br-[6px] bg-ink px-4 py-2.5 text-body text-canvas"
                >
                    <span className="sr-only">You: </span>
                    {content}
                </p>
            </div>
        );
    }

    return (
        <div className="flex justify-start">
            <div className="max-w-[92%] break-words rounded-card rounded-bl-[6px] border border-line bg-paper px-4 py-3">
                <span className="sr-only">Wasfa: </span>
                <MessageContent markdown={content} onNavigate={onNavigate} />
            </div>
        </div>
    );
}
