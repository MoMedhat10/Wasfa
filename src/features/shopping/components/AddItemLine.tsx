import { FormEvent, useState } from "react";
import { fitItem } from "../utils/listText";

/** The empty line at the foot of the Extras note, for things no recipe asked for. */
export default function AddItemLine({ onAdd, disabled }: { onAdd: (name: string) => void; disabled: boolean }) {
    const [text, setText] = useState("");

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const { name } = fitItem(text);
        if (!name) return;
        onAdd(name);
        setText("");
    };

    return (
        <form onSubmit={submit} className="flex items-center gap-2.5 pt-1">
            <span aria-hidden className="w-[18px] flex-none text-center font-display text-xl leading-none text-ink-subtle">+</span>
            <input
                aria-label="Add something to buy"
                value={text}
                maxLength={60}
                disabled={disabled}
                onChange={(e) => setText(e.target.value)}
                placeholder="add something else…"
                className="-ml-1.5 h-9 w-0 min-w-0 flex-1 rounded-control border-none bg-transparent px-1.5 font-body text-[17px] text-ink outline-none placeholder:text-placeholder focus:bg-white/60 disabled:opacity-60"
            />
            {text.trim() && (
                <button
                    type="submit"
                    disabled={disabled}
                    className="flex-none cursor-pointer whitespace-nowrap rounded-pill border-none bg-ink px-3 py-1.5 font-body text-[13px] font-medium text-canvas outline-none transition-colors hover:bg-primary focus-visible:shadow-focus"
                >
                    Add ⏎
                </button>
            )}
        </form>
    );
}
