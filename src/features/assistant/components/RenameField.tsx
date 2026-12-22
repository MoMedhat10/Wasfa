import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { TITLE_LENGTH } from "../constants";

interface Props {
    title: string;
    /** A new, non-empty title (whitespace already collapsed). */
    onSave: (title: string) => void;
    /** `returnFocus` is true when the user finished with the keyboard (Enter or Esc), false on blur. */
    onDone: (returnFocus: boolean) => void;
}

/** The conversation's title as an input: Enter or blur saves, Esc cancels; empty or unchanged saves nothing (FD-037). */
export default function RenameField({ title, onSave, onDone }: Props) {
    const [value, setValue] = useState(title);
    const inputRef = useRef<HTMLInputElement>(null);
    // Enter or Esc ends the edit; the blur that follows must not end it a second time.
    const finished = useRef(false);

    useEffect(() => {
        // After the menu that opened this has handed focus back.
        const frame = requestAnimationFrame(() => {
            inputRef.current?.focus();
            inputRef.current?.select();
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    const finish = (save: boolean, returnFocus: boolean) => {
        if (finished.current) return;
        finished.current = true;
        const next = value.replace(/\s+/g, " ").trim();
        if (save && next && next !== title) onSave(next);
        onDone(returnFocus);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            finish(true, true);
        } else if (e.key === "Escape") {
            // Don't let Esc also close the mobile drawer.
            e.preventDefault();
            e.stopPropagation();
            finish(false, true);
        }
    };

    return (
        <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => finish(true, false)}
            maxLength={TITLE_LENGTH}
            dir="auto"
            aria-label="Rename conversation"
            className="w-full rounded-[10px] border-[1.5px] border-ink bg-surface px-3 py-1.5 text-sm text-ink outline-none focus-visible:shadow-focus"
        />
    );
}
