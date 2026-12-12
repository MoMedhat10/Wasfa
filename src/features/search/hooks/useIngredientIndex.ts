import { useQuery } from "@tanstack/react-query";
import { fetchIngredientIndex } from "../services";

/** Suggestion names and starter combinations; they change rarely, so they're fetched once a visit. */
export default function useIngredientIndex() {
    return useQuery({
        queryKey: ["search-ingredients"],
        queryFn: fetchIngredientIndex,
        staleTime: Infinity,
    });
}
