import { useInfiniteQuery } from "@tanstack/react-query";
import { Recipe } from "@/common/types/Recipe";
import { fetchRecipes, RecipeDefaults } from "../services";

interface RecipesPage {
    recipes: Recipe[];
    total: number;
    totalPages: number;
}

/** Recipes loaded page by page, for "Show more" lists. */
export const useInfiniteRecipes = (params: Omit<RecipeDefaults, "page">) => {
    const query = useInfiniteQuery({
        queryKey: ["recipes", "infinite", params],
        initialPageParam: 1,
        queryFn: ({ pageParam }) => fetchRecipes({ ...params, page: pageParam }) as Promise<RecipesPage>,
        // The API echoes `page` back as a string, so track it from the request instead.
        getNextPageParam: (last, _all, lastPageParam) => (lastPageParam < last.totalPages ? lastPageParam + 1 : undefined),
    });

    const recipes = query.data?.pages.flatMap((p) => p.recipes) ?? [];
    return { ...query, recipes };
};
