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

/** Today's ingredient searches, from the server (it counts them; each new ingredient set once a day). */
export interface SearchQuota {
    plan: "GUEST" | "FREE" | "BASIC" | "PRO" | "ADMIN";
    /** null: no limit (admins). */
    limit: number | null;
    used: number;
    remaining: number | null;
    /** ISO time the count goes back to zero: midnight in Cairo. */
    resetAt: string;
}

export interface MatchResponse {
    recipes: MatchRecipe[];
    /** Missing only for an empty list, which isn't counted. */
    quota?: SearchQuota;
}
