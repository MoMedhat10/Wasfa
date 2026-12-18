/** One line of the shopping list, as GET /shopping-list sends it (newest first). */
export interface ShoppingItem {
    id: string;
    name: string;
    /** "2 cups", "2 cups + 1 cup", or "" for no amount. */
    quantity: string;
    /** The recipes it was added for; empty for items typed in by hand. */
    recipes: { id: string; name: string }[];
    /** Bought, or already in the kitchen. */
    checked: boolean;
}

/** What goes on the list: from a recipe (with its id) or typed in. */
export interface NewShoppingItem {
    name: string;
    quantity?: string;
    recipeId?: string;
}
