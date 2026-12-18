import { Link } from "react-router-dom";
import useShoppingList, { useShoppingViewer } from "../hooks/useShoppingList";
import { NewShoppingItem } from "../types";

interface AddToListButtonProps {
    items: NewShoppingItem[];
    /** "recipe": a full-width line under the ingredients; "card": a small pill on a search result. */
    variant: "recipe" | "card";
}

/** Puts ingredients on the signed-in cook's shopping list. Guests are asked to sign in; admins don't shop. */
export default function AddToListButton({ items, variant }: AddToListButtonProps) {
    const { userId, isAdmin } = useShoppingViewer();
    const { addToList, adding } = useShoppingList();
    if (isAdmin) return null;

    if (variant === "card") {
        if (!userId || !items.length) return null;
        return (
            <button
                type="button"
                disabled={adding}
                onClick={() => addToList(items)}
                aria-label={`Add ${items.length} missing to shopping list`}
                title="Add what's missing to your shopping list"
                className="cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-paper px-2.5 py-1 font-body text-xs font-medium text-ink outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus disabled:cursor-wait disabled:opacity-60"
            >
                + list
            </button>
        );
    }

    if (!userId) {
        return (
            <p className="m-0 text-label text-ink-muted print:hidden">
                <Link to="/login" className="text-primary underline hover:text-primary-hover">Sign in</Link> to save a shopping list.
            </p>
        );
    }

    return (
        <button
            type="button"
            disabled={adding || !items.length}
            onClick={() => addToList(items)}
            className="cursor-pointer self-start rounded-pill border-[1.5px] border-ink bg-transparent px-4 py-[9px] font-body text-sm text-ink outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-ink print:hidden"
        >
            {!items.length ? "You have everything ✓" : adding ? "Adding…" : `Add ${items.length} to shopping list`}
        </button>
    );
}
