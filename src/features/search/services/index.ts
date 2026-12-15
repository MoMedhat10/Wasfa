import api from "@/common/api";
import { IngredientIndex, MatchResponse, SearchQuota } from "../types";

/**
 * Recipes that use at least one of `have`, with have/missing worked out by the server.
 * Counts against today's search limit (repeating a list already searched today is free); 429 once it's used up.
 */
export const fetchMatches = async (have: string[]): Promise<MatchResponse> => {
    const { data } = await api.get<MatchResponse>("/recipes/match", { params: { have: have.join(",") } });
    return data;
};

/** How many searches are left today; counts nothing. */
export const fetchSearchQuota = async (): Promise<SearchQuota> => {
    const { data } = await api.get<{ quota: SearchQuota }>("/recipes/match/quota");
    return data.quota;
};

/** Every ingredient name with its recipe count, plus starter combinations. */
export const fetchIngredientIndex = async (): Promise<IngredientIndex> => {
    const { data } = await api.get<IngredientIndex>("/recipes/ingredients");
    return data;
};
