import { Recipe } from "@/common/types/Recipe";

export function getRecipeRating(recipe: Pick<Recipe, "comments">): string {
    const comments = recipe.comments ?? [];
    if (!comments.length) return "New";
    const avg = comments.reduce((acc, c) => acc + (Number(c.rating) || 0), 0) / comments.length;
    return avg > 0 ? avg.toFixed(1) : "New";
}
