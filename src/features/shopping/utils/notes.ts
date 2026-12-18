import { ShoppingItem } from "../types";

export interface NoteEntry {
    item: ShoppingItem;
    /** Other recipes the item is also for; it's only pinned on its first recipe's note. */
    also: string[];
}

export interface Note {
    /** The recipe's id, or "extras" for things typed in by hand. */
    key: string;
    recipe: { id: string; name: string } | null;
    entries: NoteEntry[];
    /** How many of its items are still to buy. */
    left: number;
}

export const EXTRAS_KEY = "extras";

/**
 * Sorts the list onto the fridge: one note per recipe, in the order recipes first appear
 * (the list comes newest first), with notes still to shop for ahead of finished ones.
 * The Extras note, which holds the add line, is always there and always last.
 * Inside a note, what's left to buy comes before what's in the basket.
 */
export function groupNotes(items: ShoppingItem[]): Note[] {
    const byRecipe = new Map<string, Note>();
    const extras: Note = { key: EXTRAS_KEY, recipe: null, entries: [], left: 0 };

    for (const item of items) {
        const [first, ...rest] = item.recipes;
        let note = extras;
        if (first) {
            note = byRecipe.get(first.id) ?? { key: first.id, recipe: first, entries: [], left: 0 };
            byRecipe.set(first.id, note);
        }
        note.entries.push({ item, also: rest.map(r => r.name) });
        if (!item.checked) note.left++;
    }

    const recipes = [...byRecipe.values()];
    const notes = [...recipes.filter(n => n.left > 0), ...recipes.filter(n => n.left === 0), extras];
    for (const note of notes) {
        note.entries = [...note.entries.filter(e => !e.item.checked), ...note.entries.filter(e => e.item.checked)];
    }
    return notes;
}

/** A stable small number per key, so a note keeps its paper, pin and tilt when the board reorders. */
export const seedOf = (key: string) => [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
