import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { addToast } from "@/common/lib/toast";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { CONTAINER, pageBackground } from "@/features/profile/components/Backdrops";
import { KRAFT } from "@/features/profile/constants";
import useShoppingList from "../hooks/useShoppingList";
import useListMotion from "../hooks/useListMotion";
import ListHead from "../components/ListHead";
import RecipeNote, { PinnedNote } from "../components/RecipeNote";
import AddItemLine from "../components/AddItemLine";
import ListSkeleton from "../components/ListSkeleton";
import { listText } from "../utils/listText";
import { EXTRAS_KEY, groupNotes } from "../utils/notes";
import { BOARD_GRID } from "../constants";

const PILL =
    "cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-3.5 py-1.5 font-body text-sm text-ink no-underline outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink";
const EMPTY_KEY = "empty";

/** The cook's shopping list: one note per recipe, pinned to the fridge, ticked off at the shop. */
export default function ShoppingListPage() {
    useDocumentMeta({ title: "Shopping list" });
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const { items, isLoading, isError, refetch, addToList, adding, toggle, remove, clear, clearing } = useShoppingList();
    const [confirmClear, setConfirmClear] = useState(false);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, []);

    const notes = useMemo(() => groupNotes(items), [items]);
    const ready = !isLoading && !isError;
    const empty = ready && items.length === 0;
    const got = items.filter(i => i.checked).length;
    useListMotion(rootRef, ready ? (empty ? [EMPTY_KEY] : notes.map(n => n.key)) : null, reduced);

    const share = async () => {
        const text = listText(items);
        if (navigator.share) {
            try { await navigator.share({ title: "Shopping list", text }); } catch { /* closed the sheet */ }
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            addToast({ title: "List copied", description: "Paste it into a message or a note.", color: "success" });
        } catch {
            addToast({ title: "Couldn’t copy the list", color: "danger" });
        }
    };

    const actions = (
        <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={share} disabled={got === items.length} className={PILL}>Share list</button>
            <button type="button" onClick={() => clear(true)} disabled={!got || clearing} className={PILL}>Clear ticked</button>
            {confirmClear ? (
                <>
                    <button
                        type="button"
                        onClick={() => { clear(false); setConfirmClear(false); }}
                        className={`${PILL} border-danger bg-danger text-canvas hover:border-ink`}
                    >
                        Clear all?
                    </button>
                    <button type="button" onClick={() => setConfirmClear(false)} className={`${PILL} border-transparent`}>Keep</button>
                </>
            ) : (
                <button type="button" onClick={() => setConfirmClear(true)} disabled={clearing} className={PILL}>Clear all</button>
            )}
        </div>
    );

    const addLine = <AddItemLine onAdd={(name) => addToList([{ name }])} disabled={adding} />;

    return (
        <main ref={rootRef} className="flex flex-1 flex-col" style={pageBackground}>
            <div className={`${CONTAINER} pb-[clamp(28px,4vw,48px)] pt-[clamp(28px,4vw,56px)]`}>
                <ListHead meter={ready ? { total: items.length, got } : undefined} actions={actions} />
            </div>

            {/* The fridge door: a kraft board the notes are pinned to. */}
            <section
                aria-label="Your list"
                className="flex-1 pb-[clamp(64px,8vw,112px)] pt-[clamp(40px,5vw,64px)] shadow-[inset_0_1px_0_rgba(50,42,37,.12)]"
                style={{ background: KRAFT }}
            >
                <div className={CONTAINER}>
                    {isLoading ? (
                        <ListSkeleton />
                    ) : isError ? (
                        <PinnedNote seed={0} plain reduced={reduced} className="mx-auto w-full max-w-[420px] items-start gap-3">
                            <span className="font-display text-[26px] leading-tight">Couldn’t load your list</span>
                            <span role="alert" className="text-body text-ink-muted">Check your connection and try again.</span>
                            <button type="button" onClick={() => refetch()} className={PILL}>Try again</button>
                        </PinnedNote>
                    ) : empty ? (
                        <PinnedNote seed={0} plain reduced={reduced} noteKey={EMPTY_KEY} className="mx-auto w-full max-w-[440px] gap-3">
                            <span className="font-display text-[30px] leading-tight">Nothing on the fridge</span>
                            <span className="text-body text-ink-muted">
                                Add what a recipe is missing from its page or your search, and it’s pinned up here, one note per recipe.
                            </span>
                            <Link to="/search" className={`${PILL} self-start`}>Find recipes</Link>
                            <span className="mt-1 border-t border-dashed border-ink/25 pt-2">{addLine}</span>
                        </PinnedNote>
                    ) : (
                        <div className={BOARD_GRID}>
                            {notes.map(note => (
                                <RecipeNote key={note.key} note={note} reduced={reduced} onToggle={toggle} onRemove={remove}>
                                    {note.key === EXTRAS_KEY && addLine}
                                </RecipeNote>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
