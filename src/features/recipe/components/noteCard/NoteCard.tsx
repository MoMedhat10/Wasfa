import { useState } from "react";
import { Review } from "@/common/types/Recipe";

const PAPER = ["bg-note-lemon", "bg-note-cream", "bg-note-blush", "bg-note-sage"];
const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

const hash = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);

interface NoteCardProps {
    review: Review;
    mine: boolean;
    deleting: boolean;
    /** Just arrived (e.g. freshly posted): fade it onto the board once. */
    fresh: boolean;
    onEdit: () => void;
    onDelete: () => void;
}

const formatDate = (iso: string) => {
    const date = new Date(iso);
    const sameYear = date.getFullYear() === new Date().getFullYear();
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
};

const linkButton = "cursor-pointer border-0 bg-transparent p-0 text-label";

/** One cook's note, as a sticky note: rating, date, text and signature, with edit/remove for your own. */
export default function NoteCard({ review, mine, deleting, fresh, onEdit, onDelete }: NoteCardProps) {
    const [confirming, setConfirming] = useState(false);
    const h = hash(review.id);
    const paper = PAPER[h % PAPER.length];
    const tilt = TILT[(h >> 2) % TILT.length];

    return (
        <article
            aria-busy={deleting}
            className={[
                "relative flex origin-top flex-col gap-2 px-4 pb-3.5 pt-5 shadow-note",
                paper,
                tilt,
                "motion-safe:transition-[rotate,translate,box-shadow] motion-safe:duration-200 motion-safe:ease-out",
                "hover:rotate-0 hover:-translate-y-1 hover:shadow-note-lifted",
                fresh ? "motion-safe:animate-note-in" : "",
                deleting ? "opacity-60" : "",
            ].join(" ")}
        >
            <span
                aria-hidden
                className="absolute -top-1.5 left-1/2 h-3.5 w-12 -translate-x-1/2 -rotate-3 bg-white/55 shadow-[0_1px_1px_rgba(0,0,0,.06)]"
            />

            <header className="flex items-center justify-between gap-2">
                <span className="text-label tracking-[1px] text-amber" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating) + "☆".repeat(Math.max(0, 5 - review.rating))}
                </span>
                <time dateTime={review.createdAt} className="text-xs text-ink-subtle">
                    {formatDate(review.createdAt)}
                </time>
            </header>

            <p className="m-0 whitespace-pre-line break-words text-pretty text-body leading-normal text-ink">“{review.body}”</p>

            <footer className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate font-display text-base">— {review.username}</span>
                    {mine && <span className="shrink-0 rounded-pill bg-white/60 px-1.5 text-xs text-primary">You</span>}
                </span>
                {mine && (
                    <div className="flex shrink-0 gap-2.5">
                        {deleting ? (
                            <span className="text-label text-ink-muted">Removing…</span>
                        ) : confirming ? (
                            <>
                                <button type="button" onClick={onDelete} className={`${linkButton} font-medium text-danger`}>Delete?</button>
                                <button type="button" onClick={() => setConfirming(false)} className={`${linkButton} text-ink-muted hover:text-ink`}>Keep</button>
                            </>
                        ) : (
                            <>
                                <button type="button" onClick={onEdit} className={`${linkButton} text-ink-muted underline hover:text-ink`}>Edit</button>
                                <button type="button" onClick={() => setConfirming(true)} className={`${linkButton} text-ink-muted underline hover:text-ink`}>Remove</button>
                            </>
                        )}
                    </div>
                )}
            </footer>
        </article>
    );
}
