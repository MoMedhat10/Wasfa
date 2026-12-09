import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Review } from "@/common/types/Recipe";
import NoteForm from "../noteForm/NoteForm";
import StickyNote from "../stickyNote/StickyNote";
import { useDeleteComment } from "../../hooks/useDeleteComment";
import { dropInNotes } from "../../hooks/useRecipeMotion";

const PER_PAGE = 4;

interface NotesRailProps {
    recipeId: string;
    reviews: Review[];
    /** Signed-in user's id; undefined for guests. */
    userId?: string;
    /** Admins read notes but don't write them. */
    canWrite: boolean;
    reduced: boolean;
}

type FormState = { mode: "closed" } | { mode: "add" } | { mode: "edit"; review: Review };

export default function NotesRail({ recipeId, reviews, userId, canWrite, reduced }: NotesRailProps) {
    const [form, setForm] = useState<FormState>({ mode: "closed" });
    const [page, setPage] = useState(0);
    const [deletingIds, setDeletingIds] = useState<ReadonlySet<string>>(new Set());
    const { deleteReview } = useDeleteComment(recipeId, (id) =>
        setDeletingIds((ids) => {
            const next = new Set(ids);
            next.delete(id);
            return next;
        }),
    );
    const gridRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const notes = useMemo(
        () => [...reviews].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        [reviews],
    );
    const avg = notes.length ? (notes.reduce((sum, n) => sum + n.rating, 0) / notes.length).toFixed(1) : "—";
    const pageCount = Math.max(1, Math.ceil(notes.length / PER_PAGE));
    const current = Math.min(page, pageCount - 1); // a delete may have emptied the last page
    const pageNotes = notes.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE);

    // Animate a fresh page of notes in.
    const prevPage = useRef(current);
    useEffect(() => {
        if (prevPage.current === current) return;
        prevPage.current = current;
        scrollRef.current?.scrollTo({ top: 0 });
        dropInNotes([...(gridRef.current?.querySelectorAll("[data-note]") ?? [])], reduced);
    }, [current, reduced]);

    // A note we just pinned has arrived from the server: drop it onto the board.
    const pinned = useRef(false);
    const knownIds = useRef(new Set(reviews.map((r) => r.id)));
    useEffect(() => {
        const fresh = reviews.filter((r) => !knownIds.current.has(r.id)).map((r) => r.id);
        knownIds.current = new Set(reviews.map((r) => r.id));
        if (!pinned.current || !fresh.length) return;
        pinned.current = false;
        const els = fresh
            .map((id) => gridRef.current?.querySelector(`[data-note-id="${CSS.escape(id)}"]`))
            .filter((el): el is Element => !!el);
        dropInNotes(els, reduced, true);
    }, [reviews, reduced]);

    const closeForm = () => setForm({ mode: "closed" });
    const onSaved = () => {
        if (form.mode === "add") {
            pinned.current = true;
            setPage(0);
            scrollRef.current?.scrollTo({ top: 0 });
        }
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
            className="flex max-w-full flex-[1_1_280px] flex-col gap-[18px] self-start lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] print:hidden"
        >
            <div className="flex shrink-0 items-baseline justify-between gap-3">
                <h2 id="notes-heading" className="m-0 font-display text-[28px] font-normal">Cooks’ notes</h2>
                <span className="text-sm text-amber">
                    ★ {avg} · {notes.length}
                </span>
            </div>

            {canWrite && userId && form.mode === "closed" && (
                <button
                    type="button"
                    onClick={() => setForm({ mode: "add" })}
                    className="shrink-0 cursor-pointer rounded-[4px] border-[1.5px] border-dashed border-ink bg-transparent p-3 text-body text-ink transition-colors hover:bg-paper"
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
                    Cooked this? <Link to="/login" className="text-primary hover:text-primary-hover">Sign in</Link> to pin a note.
                </div>
            )}

            <div
                ref={scrollRef}
                className="-m-3 p-3 overscroll-contain [scrollbar-width:thin] lg:min-h-0 lg:flex-1 lg:overflow-y-auto"
            >
                {notes.length > 0 ? (
                    <div ref={gridRef} className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-[22px]">
                        {pageNotes.map((review) => (
                            <StickyNote
                                key={review.id}
                                review={review}
                                index={notes.indexOf(review)}
                                mine={!!userId && review.user === userId}
                                deleting={deletingIds.has(review.id)}
                                reduced={reduced}
                                onEdit={() => setForm({ mode: "edit", review })}
                                onDelete={() => remove(review.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <span className="text-sm text-ink-muted">No notes yet. Be the first to pin one.</span>
                )}
            </div>

            {pageCount > 1 && (
                <nav aria-label="Notes pages" className="flex shrink-0 items-center justify-between gap-3 border-t border-line pt-1.5">
                    <button type="button" onClick={() => setPage(current - 1)} disabled={current === 0} className={flipButton}>
                        ‹ Newer
                    </button>
                    <span className="font-display text-xl">
                        {current + 1}
                        <span className="text-placeholder"> / {pageCount}</span>
                    </span>
                    <button type="button" onClick={() => setPage(current + 1)} disabled={current === pageCount - 1} className={flipButton}>
                        Older ›
                    </button>
                </nav>
            )}
        </aside>
    );
}
