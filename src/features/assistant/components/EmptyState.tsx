import { Sparkles } from "lucide-react";
import { SUGGESTIONS } from "../constants";
import { CHIP } from "./styles";

interface Props {
    onPick: (text: string) => void;
    disabled?: boolean;
    suggestions?: readonly string[];
    /** The widget's own heading, e.g. "Ask about Koshari" on a recipe page (FD-046). */
    heading?: string;
    /** The widget: less space above, no description. */
    compact?: boolean;
}

/** A new chat with nothing sent yet: a greeting and prompts that each lead into one of the assistant's skills (FD-017). */
export default function EmptyState({ onPick, disabled, suggestions = SUGGESTIONS, heading = "What are we cooking today?", compact = false }: Props) {
    return (
        <div className={`flex flex-col items-start ${compact ? "gap-4 pt-2" : "gap-5 pt-[clamp(16px,8vh,96px)]"}`}>
            <span className="grid size-11 place-items-center rounded-full bg-primary-ring text-primary">
                <Sparkles size={20} aria-hidden />
            </span>
            <div className="flex flex-col gap-2">
                <h2 dir="auto" className="font-display text-caption-lg text-ink">
                    {heading}
                </h2>
                {!compact && (
                    <p className="max-w-[52ch] text-body text-ink-muted">
                        Ask for recipes from what you have, build your shopping list, or check what your plan includes.
                    </p>
                )}
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Suggestions">
                {suggestions.map((text) => (
                    <li key={text}>
                        <button type="button" disabled={disabled} onClick={() => onPick(text)} className={CHIP}>
                            {text}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
