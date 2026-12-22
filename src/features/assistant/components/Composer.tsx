import { FormEvent, KeyboardEvent, ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { MAX_MESSAGE_LENGTH } from "../constants";
import { ErrorText } from "../utils/errorText";
import { canSend, cleanMessage } from "../utils/message";

/** About six lines; past that the box scrolls. */
const MAX_HEIGHT_PX = 168;
/** About four lines, in the widget (FD-045). */
const COMPACT_MAX_HEIGHT_PX = 112;
/** The character counter appears from here (FD-033). */
export const COUNTER_FROM = 800;

interface Props {
    onSend: (text: string) => void;
    /** A reply (or a decision) is on the way: typing is fine, sending waits. */
    isSending: boolean;
    /** After a failed send: the text to put back (only into an empty box). */
    failedText?: string;
    /** Changes with every failure, so the same text can be put back twice. */
    failure?: unknown;
    /** The last send's error, shown under the box (FD-034). */
    error?: ErrorText | null;
    /** The user edited the text: the error no longer applies. */
    onClearError?: () => void;
    /** Left side of the row under the box: the quota meter (FD-030). */
    meter?: ReactNode;
    /** A muted line above the box (the unsaved-conversation note, FD-035). */
    note?: string;
    /** The widget: tighter sides and a shorter box. */
    compact?: boolean;
}

type Level = "ok" | "near" | "over";

/** The message box: Enter sends, Shift+Enter adds a line, IME composition never sends (step 3). */
export default function Composer({ onSend, isSending, failedText, failure, error, onClearError, meter, note, compact = false }: Props) {
    const [text, setText] = useState("");
    const boxRef = useRef<HTMLTextAreaElement>(null);
    const wasSending = useRef(isSending);
    const sendable = canSend(text) && !isSending;
    const id = useId();

    // The counter counts the text the server will count (FD-007, FD-033).
    const length = cleanMessage(text).length;
    const level: Level = length > MAX_MESSAGE_LENGTH ? "over" : length >= COUNTER_FROM ? "near" : "ok";
    const [announcement, setAnnouncement] = useState("");
    const lastLevel = useRef<Level>("ok");
    useEffect(() => {
        // Announce crossing a threshold, never every keystroke.
        if (level === lastLevel.current) return;
        lastLevel.current = level;
        setAnnouncement(
            level === "over"
                ? `Over the ${MAX_MESSAGE_LENGTH}-character limit`
                : level === "near"
                  ? `${MAX_MESSAGE_LENGTH - length} characters left`
                  : "",
        );
    }, [level, length]);

    // Grow with the text, up to MAX_HEIGHT_PX.
    useLayoutEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        box.style.height = "auto";
        box.style.height = `${Math.min(box.scrollHeight, compact ? COMPACT_MAX_HEIGHT_PX : MAX_HEIGHT_PX)}px`;
    }, [text, compact]);

    // Put a failed message back, unless the user already typed something new.
    useEffect(() => {
        if (failedText) setText((current) => current || failedText);
    }, [failedText, failure]);

    // Back to the box once the reply arrives.
    useEffect(() => {
        if (wasSending.current && !isSending) boxRef.current?.focus();
        wasSending.current = isSending;
    }, [isSending]);

    const submit = () => {
        if (!sendable) return;
        onSend(text);
        setText("");
    };

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        submit();
    };

    const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        // keyCode 229: Safari reports the Enter that ends a composition this way.
        if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        submit();
    };

    const counterId = `${id}-count`;
    const errorId = `${id}-error`;
    const describedBy = [level !== "ok" && counterId, error && errorId].filter(Boolean).join(" ") || undefined;
    const showFooter = !!meter || level !== "ok";

    return (
        <form
            onSubmit={onSubmit}
            className={`border-t border-line bg-canvas pb-[max(12px,env(safe-area-inset-bottom))] pt-3 ${compact ? "px-3" : "px-4"}`}
        >
            <div className="mx-auto w-full max-w-[760px]">
                {note && <p className="mb-2 px-2 text-label text-ink-muted">{note}</p>}
                <div className="flex items-end gap-2 rounded-[22px] border-[1.5px] border-line bg-surface py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-ink focus-within:shadow-focus">
                    <textarea
                        ref={boxRef}
                        value={text}
                        onChange={(e) => {
                            setText(e.target.value);
                            if (error) onClearError?.();
                        }}
                        onKeyDown={onKeyDown}
                        rows={1}
                        dir="auto"
                        aria-label="Message the assistant"
                        aria-describedby={describedBy}
                        aria-invalid={level === "over" || undefined}
                        placeholder="Ask about recipes, your list or your plan…"
                        className="min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-body text-ink outline-none placeholder:text-placeholder"
                    />
                    <button
                        type="submit"
                        disabled={!sendable}
                        aria-label={isSending ? "Waiting for the reply" : "Send message"}
                        className="grid size-9 flex-none cursor-pointer place-items-center rounded-full bg-ink text-canvas outline-none transition-colors hover:bg-primary focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
                    >
                        {isSending ? (
                            <Loader2 size={18} aria-hidden className="animate-spin motion-reduce:animate-none" />
                        ) : (
                            <ArrowUp size={18} aria-hidden />
                        )}
                    </button>
                </div>

                {error && (
                    <div
                        id={errorId}
                        role="alert"
                        className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-label ${error.tone === "warning" ? "text-amber" : "text-danger"}`}
                    >
                        <span>{error.text}</span>
                        {error.retry && (
                            <button
                                type="button"
                                onClick={submit}
                                disabled={!sendable}
                                className="cursor-pointer rounded-[4px] font-medium text-ink underline underline-offset-2 outline-none hover:text-primary focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Try again
                            </button>
                        )}
                    </div>
                )}

                {showFooter && (
                    <div className="mt-1.5 flex min-h-[18px] items-center justify-between gap-3 px-2 text-label">
                        {meter ?? <span />}
                        {level !== "ok" && (
                            <span id={counterId} className={level === "over" ? "text-danger" : "text-ink-subtle"}>
                                {length} / {MAX_MESSAGE_LENGTH}
                            </span>
                        )}
                    </div>
                )}
                <span className="sr-only" aria-live="polite">
                    {announcement}
                </span>
            </div>
        </form>
    );
}
