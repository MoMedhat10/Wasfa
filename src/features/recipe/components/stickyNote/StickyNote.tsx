import { useState } from "react";
import { Review } from "@/common/types/Recipe";
import { NOTE_SHADOW, noteHover } from "../../hooks/useRecipeMotion";

const PAPER = ["#f6e3a8", "#fffdf8", "#efd9cc", "#e3e6d6"];
const TILT = [-2.2, 1.6, -1.1, 2];

interface StickyNoteProps {
    review: Review;
    /** Position in the full list; picks a stable paper colour and tilt. */
    index: number;
    mine: boolean;
    deleting: boolean;
    reduced: boolean;
    onEdit: () => void;
    onDelete: () => void;
}

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const linkButton = "cursor-pointer border-0 bg-transparent p-0 text-label";

export default function StickyNote({ review, index, mine, deleting, reduced, onEdit, onDelete }: StickyNoteProps) {
    const [confirming, setConfirming] = useState(false);
    const tilt = TILT[index % TILT.length];

    return (
        <div
            data-note=""
            data-note-id={review.id}
            onMouseEnter={(e) => noteHover(e.currentTarget, true, tilt, reduced)}
            onMouseLeave={(e) => noteHover(e.currentTarget, false, tilt, reduced)}
            className="relative flex origin-top flex-col gap-2 px-4 pb-3.5 pt-4"
            style={{ background: PAPER[index % PAPER.length], transform: `rotate(${tilt}deg)`, boxShadow: NOTE_SHADOW }}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="text-label tracking-[1px] text-amber" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating) + "☆".repeat(Math.max(0, 5 - review.rating))}
                </span>
                <span className="text-xs text-ink-subtle">{formatDate(review.createdAt)}</span>
            </div>
            <p className="m-0 text-pretty text-body leading-normal">“{review.body}”</p>
            <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base">— {review.username}</span>
                {mine && (
                    <div className="flex gap-2.5">
                        {deleting ? (
                            <span className="text-label text-ink-muted">Removing…</span>
                        ) : confirming ? (
                            <>
                                <button type="button" onClick={onDelete} className={`${linkButton} font-medium text-danger`}>Delete?</button>
                                <button type="button" onClick={() => setConfirming(false)} className={`${linkButton} text-ink-muted`}>Keep</button>
                            </>
                        ) : (
                            <>
                                <button type="button" onClick={onEdit} className={`${linkButton} text-ink-muted underline hover:text-ink`}>Edit</button>
                                <button type="button" onClick={() => setConfirming(true)} className={`${linkButton} text-ink-muted underline hover:text-ink`}>Remove</button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
