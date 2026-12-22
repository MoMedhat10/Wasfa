/** Why someone was sent to the premium gate. */
export type GateReason = "recipe" | "favorites" | "searches" | "assistant";

/** Link to the premium gate, e.g. from a locked recipe, from Favourites on the Free plan, or after the day's searches or assistant messages run out. */
export const upgradePath = (reason: GateReason, recipeId?: string) =>
    `/upgrade?reason=${reason}${recipeId ? `&id=${encodeURIComponent(recipeId)}` : ""}`;
