import { useState } from "react";
import { Review } from "@/common/types/Recipe";
import AddRating from "../addRating/AddRating";
import { useAddComment } from "../../hooks/useAddComment";
import { useUpdateComment } from "../../hooks/useUpdateComment";

interface NoteFormProps {
    recipeId: string;
    userId: string;
    /** The note being edited; omit to write a new one. */
    editing?: Review;
    onSaved: () => void;
    onCancel: () => void;
}

/** Inline form in the notes rail: write a new note, or edit the text of one of yours. */
export default function NoteForm({ recipeId, userId, editing, onSaved, onCancel }: NoteFormProps) {
    const [draft, setDraft] = useState(editing?.body ?? "");
    const [rating, setRating] = useState(editing?.rating ?? 0);
    const { createComment, isPending: adding } = useAddComment(recipeId);
    const { EditComment, isPending: updating } = useUpdateComment(recipeId);

    const pending = adding || updating;
    const body = draft.trim();
    const incomplete = body.length < 2 || rating === 0;
    const canSubmit = !incomplete && !pending && (!editing || body !== editing.body);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        if (editing) {
            EditComment({ commentId: editing.id, body }, { onSuccess: onSaved });
        } else {
            createComment({ recipeId, userId, body, rating }, { onSuccess: onSaved });
        }
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-control border border-line bg-paper p-4">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink">{editing ? "Edit your note" : "Write a note"}</span>
                <AddRating rating={rating} setRating={setRating} disabled={!!editing} />
            </div>
            <textarea
                autoFocus
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={pending}
                aria-label="Your note"
                placeholder="What worked? What would you change?"
                className="w-full resize-y rounded-control border border-line bg-surface px-3 py-2 text-body leading-normal text-ink outline-none placeholder:text-placeholder focus:border-primary focus:shadow-focus disabled:opacity-60"
            />
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-subtle">{incomplete ? "Add a rating and a few words" : ""}</span>
                <div className="flex shrink-0 gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={pending}
                        className="cursor-pointer border-0 bg-transparent px-2.5 py-2 text-sm text-ink-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={!canSubmit}
                        className="cursor-pointer rounded-pill border-0 bg-primary px-[18px] py-[9px] text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-taupe"
                    >
                        {editing ? (updating ? "Saving…" : "Save") : adding ? "Posting…" : "Post"}
                    </button>
                </div>
            </div>
        </form>
    );
}
