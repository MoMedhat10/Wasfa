import api from "@/common/api";
import { IngredientIndex, MatchRecipe } from "../types";

/** Recipes that use at least one of `have`, with have/missing worked out by the server. */
export const fetchMatches = async (have: string[]): Promise<MatchRecipe[]> => {
    const { data } = await api.get<{ recipes: MatchRecipe[] }>("/recipes/match", { params: { have: have.join(",") } });
    return data.recipes;
};

/** Every ingredient name with its recipe count, plus starter combinations. */
export const fetchIngredientIndex = async (): Promise<IngredientIndex> => {
    const { data } = await api.get<IngredientIndex>("/recipes/ingredients");
    return data;
};
