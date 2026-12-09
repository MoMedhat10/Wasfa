import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Review } from "@/common/types/Recipe";
import NoteForm from "../noteForm/NoteForm";
import NoteCard from "../noteCard/NoteCard";
import { useDeleteComment } from "../../hooks/useDeleteComment";

const PER_PAGE = 4;

interface NotesRailProps {
    recipeId: string;
    reviews: Review[];
    /** Signed-in user's id; undefined for guests. */
    userId?: string;
    /** Admins read notes but don't write them. */
    canWrite: boolean;
}

type FormState = { mode: "closed" } | { mode: "add" } | { mode: "edit"; review: Review };

export default function NotesRail({ recipeId, reviews, userId, canWrite }: NotesRailProps) {
    const [form, setForm] = useState<FormState>({ mode: "closed" });
    const [page, setPage] = useState(0);
    // Notes already here on first render don't animate; anything that arrives later (e.g. one you just posted) fades in once.
    const [initialIds] = useState(() => new Set(reviews.map((r) => r.id)));
    const [deletingIds, setDeletingIds] = useState<ReadonlySet<string>>(new Set());
    const { deleteReview } = useDeleteComment(recipeId, (id) =>
        setDeletingIds((ids) => {
            const next = new Set(ids);
            next.delete(id);
            return next;
        }),
    );
    const scrollRef = useRef<HTMLDivElement>(null);

    const notes = useMemo(
        () => [...reviews].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        [reviews],
    );
    const avg = notes.length ? (notes.reduce((sum, n) => sum + n.rating, 0) / notes.length).toFixed(1) : "—";
    const pageCount = Math.max(1, Math.ceil(notes.length / PER_PAGE));
    const current = Math.min(page, pageCount - 1); // a delete may have emptied the last page
    const pageNotes = notes.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE);

    const goToPage = (next: number) => {
        setPage(next);
        scrollRef.current?.scrollTo({ top: 0 });
    };

    const closeForm = () => setForm({ mode: "closed" });
    const onSaved = () => {
        // Newest first: a fresh note lands at the top of page one.
        if (form.mode === "add") goToPage(0);
        closeForm();
    };

    const remove = (id: string) => {
        setDeletingIds((ids) => new Set(ids).add(id));
        deleteReview(id);
        if (form.mode === "edit" && form.review.id === id) closeForm();
    };

    const flipButton = "cursor-pointer border-0 bg-transparent px-0 py-2.5 text-sm text-ink disabled:cursor-default disabled:opacity-30";

    return (
        <aside
            aria-labelledby="notes-heading"
            className="flex max-w-full flex-[1_1_280px] flex-col gap-4 self-start max-lg:basis-full lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] print:hidden"
        >
            <div className="flex shrink-0 items-baseline justify-between gap-3">
                <h2 id="notes-heading" className="m-0 font-display text-[28px] font-normal">Cooks’ notes</h2>
                <span className="text-sm text-ink-muted">
                    <span className="text-amber">★ {avg}</span> · {notes.length} {notes.length === 1 ? "note" : "notes"}
                </span>
            </div>

            {canWrite && userId && form.mode === "closed" && (
                <button
                    type="button"
                    onClick={() => setForm({ mode: "add" })}
                    className="shrink-0 cursor-pointer rounded-control border-[1.5px] border-dashed border-line-strong bg-transparent p-3 text-body text-ink hover:border-ink hover:bg-paper"
                >
                    + Leave a note
                </button>
            )}
            {canWrite && userId && form.mode !== "closed" && (
                <div className="shrink-0">
                    <NoteForm
                        key={form.mode === "edit" ? form.review.id : "add"}
                        recipeId={recipeId}
                        userId={userId}
                        editing={form.mode === "edit" ? form.review : undefined}
                        onSaved={onSaved}
                        onCancel={closeForm}
                    />
                </div>
            )}
            {!userId && (
                <div className="shrink-0 rounded-control border-[1.5px] border-dashed border-line-strong p-3.5 text-sm leading-normal text-ink-muted">
                    Cooked this? <Link to="/login" className="text-primary hover:text-primary-hover">Sign in</Link> to leave a note.
                </div>
            )}

            {/* Padding inside the scroll box (offset by the negative margin) keeps tilted corners, tape and shadows from being clipped. */}
            <div ref={scrollRef} className="-m-3 p-3 overscroll-contain [scrollbar-width:thin] lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overflow-x-hidden">
                {notes.length > 0 ? (
                    <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-1">
                        {pageNotes.map((review) => (
                            <li key={review.id}>
                                <NoteCard
                                    review={review}
                                    mine={!!userId && review.user === userId}
                                    deleting={deletingIds.has(review.id)}
                                    fresh={!initialIds.has(review.id)}
                                    onEdit={() => setForm({ mode: "edit", review })}
                                    onDelete={() => remove(review.id)}
                                />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="m-0 rounded-control border border-dashed border-line p-4 text-sm text-ink-muted">
                        No notes yet. Be the first to share one.
                    </p>
                )}
            </div>

            {pageCount > 1 && (
                <nav aria-label="Notes pages" className="flex shrink-0 items-center justify-between gap-3 border-t border-line pt-1.5">
                    <button type="button" onClick={() => goToPage(current - 1)} disabled={current === 0} className={flipButton}>
                        ‹ Newer
                    </button>
                    <span className="font-display text-xl">
                        {current + 1}
                        <span className="text-placeholder"> / {pageCount}</span>
                    </span>
                    <button type="button" onClick={() => goToPage(current + 1)} disabled={current === pageCount - 1} className={flipButton}>
                        Older ›
                    </button>
                </nav>
            )}
        </aside>
    );
}
