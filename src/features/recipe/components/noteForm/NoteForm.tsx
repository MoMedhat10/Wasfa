import { useState } from "react";
import { Review } from "@/common/types/Recipe";
import AddRating from "../addRating/AddRating";
import { useAddComment } from "../../hooks/useAddComment";
import { useUpdateComment } from "../../hooks/useUpdateComment";

interface NoteFormProps {
    recipeId: string;
    userId: string;
    /** The note being edited; omit to pin a new one. */
    editing?: Review;
    onSaved: () => void;
    onCancel: () => void;
}

/** Inline form in the notes rail: pin a new note, or edit the text of one of yours. */
export default function NoteForm({ recipeId, userId, editing, onSaved, onCancel }: NoteFormProps) {
    const [draft, setDraft] = useState(editing?.body ?? "");
    const [rating, setRating] = useState(editing?.rating ?? 0);
    const { createComment, isPending: adding } = useAddComment(recipeId);
    const { EditComment, isPending: updating } = useUpdateComment(recipeId);

    const pending = adding || updating;
    const body = draft.trim();
    const canSubmit = body.length >= 2 && rating > 0 && !pending && (!editing || body !== editing.body);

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
        <form onSubmit={submit} className="flex flex-col gap-2.5 rounded-control border-[1.5px] border-dashed border-ink bg-paper p-3.5">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{editing ? "Edit your note" : "Pin a note"}</span>
                <AddRating rating={rating} setRating={setRating} disabled={!!editing} />
            </div>
            <textarea
                autoFocus
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Your note"
                placeholder="What worked? What would you change?"
                className="w-full resize-y border-0 border-b-[1.5px] border-line bg-transparent px-0 py-1 text-body leading-normal text-ink outline-none transition-colors focus:border-primary"
            />
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="cursor-pointer border-0 bg-transparent px-2.5 py-2 text-sm text-ink-muted hover:text-ink"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={!canSubmit}
                    className="cursor-pointer rounded-pill border-0 bg-primary px-[18px] py-[9px] text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-taupe"
                >
                    {editing ? (updating ? "Updating…" : "Update") : adding ? "Pinning…" : "Pin it"}
                </button>
            </div>
        </form>
    );
}
