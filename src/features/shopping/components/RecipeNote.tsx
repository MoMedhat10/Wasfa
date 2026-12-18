import { ReactNode, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { NOTE_SHADOW, noteHover } from "@/features/recipe/hooks/useRecipeMotion";
import { NOTE_PAPER, NOTE_TILT, PIN_COLORS } from "@/features/profile/constants";
import { Note, seedOf } from "../utils/notes";
import ListItem from "./ListItem";

interface PinnedNoteProps {
    /** Picks the note's paper, pin and tilt; the same seed always looks the same. */
    seed: number;
    /** Plain white paper with an ink pin, for the Extras note and the board's messages. */
    plain?: boolean;
    reduced: boolean;
    label?: string;
    noteKey?: string;
    className?: string;
    children: ReactNode;
}

/** A sticky note pushed onto the board: tinted paper, a slight tilt, a pin, and a wobble on hover. */
export function PinnedNote({ seed, plain, reduced, label, noteKey, className = "", children }: PinnedNoteProps) {
    const tilt = plain ? -0.8 : NOTE_TILT[seed % NOTE_TILT.length];
    const paper = plain ? "var(--color-paper)" : NOTE_PAPER[seed % NOTE_PAPER.length];
    const pin = plain ? "var(--color-ink)" : PIN_COLORS[seed % PIN_COLORS.length];

    return (
        <article
            data-note=""
            data-note-key={noteKey}
            aria-label={label}
            onMouseEnter={(e) => noteHover(e.currentTarget, true, tilt, reduced)}
            onMouseLeave={(e) => noteHover(e.currentTarget, false, tilt, reduced)}
            className={`relative flex origin-top flex-col gap-2 px-[18px] pb-4 pt-5 ${className}`}
            style={{ background: paper, transform: `rotate(${tilt}deg)`, boxShadow: NOTE_SHADOW }}
        >
            {/* Push-pin; a child of the note, so it tilts and wobbles with it. */}
            <span
                aria-hidden
                className="absolute -top-1.5 left-1/2 size-3.5 -translate-x-1/2 rounded-full shadow-[0_2px_2px_rgba(50,42,37,.35)]"
                style={{ background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,.6) 0 1.5px, transparent 2.5px), ${pin}` }}
            />
            {children}
        </article>
    );
}

/** The rubber stamp that thumps onto a note once everything on it is in the basket. */
function GotItStamp({ reduced }: { reduced: boolean }) {
    const ref = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
        if (reduced || !ref.current) return;
        const tween = gsap.fromTo(ref.current, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 0.85, duration: 0.4, ease: "power4.in" });
        return () => { tween.kill(); };
    }, [reduced]);

    return (
        <span
            ref={ref}
            aria-hidden
            className="pointer-events-none absolute right-4 top-[42%] -rotate-[11deg] rounded-[6px] border-[2.5px] border-sage px-3 pb-0.5 pt-1 font-display text-[26px] uppercase leading-none tracking-[.08em] text-sage mix-blend-multiply"
            style={{ opacity: 0.85 }}
        >
            Got it
        </span>
    );
}

interface RecipeNoteProps {
    note: Note;
    reduced: boolean;
    onToggle: (id: string, checked: boolean) => void;
    onRemove: (id: string) => void;
    /** Extra lines at the foot of the note: the Extras note's add line. */
    children?: ReactNode;
}

/** One recipe's shopping, pinned to the board. With no recipe, it's the Extras note. */
export default function RecipeNote({ note, reduced, onToggle, onRemove, children }: RecipeNoteProps) {
    const { recipe, entries, left } = note;
    const done = entries.length > 0 && left === 0;
    const title = recipe?.name ?? "Extras";

    return (
        <PinnedNote seed={seedOf(note.key)} plain={!recipe} reduced={reduced} label={`For ${title}`} noteKey={note.key}>
            <header className="flex items-baseline justify-between gap-3 border-b border-dashed border-ink/25 pb-2">
                {recipe ? (
                    <Link
                        to={`/recipe/${recipe.id}`}
                        className="min-w-0 font-display text-[23px] leading-[1.1] text-ink no-underline outline-none hover:text-primary focus-visible:text-primary focus-visible:underline"
                    >
                        {recipe.name} <span aria-hidden className="text-lg">→</span>
                    </Link>
                ) : (
                    <span className="font-display text-[23px] leading-[1.1]">Extras</span>
                )}
                <span className="whitespace-nowrap text-xs text-ink-muted">
                    {left ? `${left} left` : done ? "all got" : ""}
                </span>
            </header>

            {entries.length > 0 ? (
                <ul className={`m-0 flex list-none flex-col p-0 transition-opacity ${done ? "opacity-55" : ""}`}>
                    {entries.map(({ item, also }) => (
                        <ListItem
                            key={item.id}
                            item={item}
                            also={also}
                            reduced={reduced}
                            onToggle={(c) => onToggle(item.id, c)}
                            onRemove={() => onRemove(item.id)}
                        />
                    ))}
                </ul>
            ) : (
                !recipe && <p className="m-0 text-[13px] text-ink-muted">Anything no recipe asked for: milk, bread, bin bags…</p>
            )}

            {children}
            {done && <GotItStamp reduced={reduced} />}
        </PinnedNote>
    );
}
