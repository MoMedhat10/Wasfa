/** Why someone was sent to the premium gate. */
export type GateReason = "recipe" | "favorites";

/** Link to the premium gate, e.g. from a locked recipe or from Favourites on the Free plan. */
export const upgradePath = (reason: GateReason, recipeId?: string) =>
    `/upgrade?reason=${reason}${recipeId ? `&id=${encodeURIComponent(recipeId)}` : ""}`;
