import { Recipe } from "@/common/types/Recipe";
import { getRecipeRating } from "@/common/utils/recipeRating";

export const LEVELS: Recipe["level"][] = ["Easy", "Intermediate", "Hard"];

export type Tab = "All" | Recipe["level"];

export type SortKey = "recent" | "quick" | "rating" | "az";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "recent", label: "Recently saved" },
    { value: "quick", label: "Quickest first" },
    { value: "rating", label: "Top rated" },
    { value: "az", label: "A to Z" },
];

/** A saved recipe with its place in the stored list (0 = saved first). */
export type SavedRecipe = { recipe: Recipe; order: number };

/** Unrated ("New") recipes rank below every rated one. */
const ratingOf = (r: Recipe) => {
    const v = Number(getRecipeRating(r));
    return Number.isFinite(v) ? v : -1;
};

export const SORTS: Record<SortKey, (a: SavedRecipe, b: SavedRecipe) => number> = {
    // Favourites are stored oldest first, so the newest has the highest order.
    recent: (a, b) => b.order - a.order,
    quick: (a, b) => a.recipe.cookTime - b.recipe.cookTime || b.order - a.order,
    rating: (a, b) => ratingOf(b.recipe) - ratingOf(a.recipe) || b.order - a.order,
    az: (a, b) => a.recipe.name.localeCompare(b.recipe.name),
};
