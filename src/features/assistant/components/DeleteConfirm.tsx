import { KeyboardEvent, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { PILL } from "./styles";

interface Props {
    onDelete: () => void;
    onKeep: () => void;
    deleting: boolean;
}

/** "Delete this chat?" in place of the item, like the Shopping List's "Clear all" (FD-038). Focus starts on Keep; Esc keeps. */
export default function DeleteConfirm({ onDelete, onKeep, deleting }: Props) {
    const keepRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const frame = requestAnimationFrame(() => keepRef.current?.focus());
        return () => cancelAnimationFrame(frame);
    }, []);

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || deleting) return;
        e.preventDefault();
        e.stopPropagation();
        onKeep();
    };

    return (
        <div role="group" aria-label="Delete this chat?" onKeyDown={onKeyDown} className="flex flex-col gap-2 rounded-[10px] bg-surface-muted/60 px-3 py-2.5">
            <span className="text-sm text-ink">Delete this chat?</span>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={onDelete}
                    disabled={deleting}
                    aria-busy={deleting || undefined}
                    className={`${PILL} border-danger bg-danger text-canvas hover:border-ink`}
                >
                    {deleting && <Loader2 size={14} aria-hidden className="animate-spin motion-reduce:animate-none" />}
                    {deleting ? "Deleting…" : "Delete"}
                </button>
                <button ref={keepRef} type="button" onClick={onKeep} disabled={deleting} className={`${PILL} border-transparent`}>
                    Keep
                </button>
            </div>
        </div>
    );
}
