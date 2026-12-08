import { Link } from "react-router-dom";
import { NOTE_SHADOW, noteHover } from "@/features/recipe/hooks/useRecipeMotion";
import { ProfileNote } from "../hooks/useFetchUser";
import { NOTE_PAPER, NOTE_TILT, PIN_COLORS, noteRecipe, stars } from "../constants";
import SectionHead from "./SectionHead";

interface ProfileNotesProps {
    /** The newest notes to show, newest first. */
    notes: ProfileNote[];
    reduced: boolean;
}

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export default function ProfileNotes({ notes, reduced }: ProfileNotesProps) {
    return (
        <section aria-labelledby="notes-title" className="flex flex-col gap-[clamp(24px,3vw,36px)]">
            <SectionHead id="notes-title" eyebrow="Your latest reviews" title="Your notes" />

            {notes.length > 0 ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-[clamp(22px,2.6vw,32px)]">
                    {notes.map((note, i) => {
                        const tilt = NOTE_TILT[i % NOTE_TILT.length];
                        const recipe = noteRecipe(note.recipe);
                        return (
                            <div
                                key={note.id}
                                data-note=""
                                onMouseEnter={(e) => noteHover(e.currentTarget, true, tilt, reduced)}
                                onMouseLeave={(e) => noteHover(e.currentTarget, false, tilt, reduced)}
                                className="relative flex origin-top flex-col gap-2.5 px-[18px] pb-4 pt-[18px]"
                                style={{ background: NOTE_PAPER[i % NOTE_PAPER.length], transform: `rotate(${tilt}deg)`, boxShadow: NOTE_SHADOW }}
                            >
                                {/* Push-pin; a child of the note, so it tilts and wobbles with it. */}
                                <span
                                    aria-hidden
                                    className="absolute -top-1.5 left-1/2 size-3.5 -translate-x-1/2 rounded-full shadow-[0_2px_2px_rgba(50,42,37,.35)]"
                                    style={{ background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,.6) 0 1.5px, transparent 2.5px), ${PIN_COLORS[i % PIN_COLORS.length]}` }}
                                />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm tracking-[1px] text-amber" aria-label={`${note.rating} out of 5 stars`}>
                                        {stars(note.rating)}
                                    </span>
                                    <span className="text-xs text-ink-subtle">{formatDate(note.createdAt)}</span>
                                </div>
                                <p className="m-0 text-pretty text-base leading-normal">“{note.body}”</p>
                                {recipe ? (
                                    <Link
                                        to={`/recipe/${recipe.id}`}
                                        className="mt-auto flex items-baseline justify-between gap-2 border-t border-dashed border-ink/25 pt-2.5 text-ink no-underline outline-none hover:text-primary focus-visible:text-primary focus-visible:underline"
                                    >
                                        <span className="text-xs text-ink-muted">on</span>
                                        <span className="flex-1 font-display text-xl">{recipe.name ?? "this recipe"}</span>
                                        <span aria-hidden>→</span>
                                    </Link>
                                ) : (
                                    <span className="mt-auto border-t border-dashed border-ink/25 pt-2.5 text-xs text-ink-muted">
                                        on a recipe that's no longer on Wasfa
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center gap-2 rounded-[4px] border-[1.5px] border-dashed border-ink/30 bg-paper/50 px-6 py-9 text-center">
                    <span className="font-display text-[28px]">No notes yet</span>
                    <span className="max-w-[28em] text-body text-ink-muted">
                        Cook something, then pin a note on the recipe card. It shows up here.
                    </span>
                </div>
            )}
        </section>
    );
}
