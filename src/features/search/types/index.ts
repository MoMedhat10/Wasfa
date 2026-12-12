/** One recipe from GET /recipes/match: what the cook has for it and what they'd still need. */
export interface MatchRecipe {
    id: string;
    name: string;
    image?: { url: string; public_id: string };
    cookTime: number;
    level: "Easy" | "Intermediate" | "Hard";
    premium: boolean;
    /** Average of its reviews, or null when nobody has rated it yet. */
    rating: number | null;
    haveCount: number;
    missingCount: number;
    /** Empty when `locked`: the server keeps a locked recipe's ingredients to itself. */
    have: string[];
    missing: string[];
    /** A premium recipe this caller's plan doesn't open. */
    locked: boolean;
}

export interface IngredientName {
    name: string;
    /** How many recipes a search for this name finds. */
    count: number;
}

export interface IngredientCombo {
    items: [string, string];
    /** Recipes that use both. */
    count: number;
}

export interface IngredientIndex {
    ingredients: IngredientName[];
    combos: IngredientCombo[];
}

export type SortKey = "match" | "quick" | "rating";
