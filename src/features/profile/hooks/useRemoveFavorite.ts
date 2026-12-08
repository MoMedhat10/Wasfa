import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { addToast } from "@heroui/react";
import { Recipe } from "@/common/types/Recipe";
import { toggleFavorite } from "@/features/recipe/services";
import { UNDO_MS } from "../constants";

/**
 * Removing from the recipe box with a grace period. The card disappears at
 * once, but the favourite is only toggled off on the server once the Undo
 * window has passed. Undo therefore never touches the server and the
 * recipe keeps its place in the list. A second removal, or leaving the
 * page, sends the pending one straight away.
 */
export default function useRemoveFavorite(userId: string) {
    const queryClient = useQueryClient();
    const [hidden, setHidden] = useState<string[]>([]);
    const [pending, setPending] = useState<Recipe | null>(null);
    const pendingRef = useRef<Recipe | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>();

    const unhide = (id: string) => setHidden((h) => h.filter((x) => x !== id));

    const commit = useCallback(
        (recipe: Recipe) => {
            toggleFavorite(recipe.id)
                .then(() => queryClient.invalidateQueries({ queryKey: ["user", userId] }))
                .then(() => unhide(recipe.id))
                .catch((err: unknown) => {
                    unhide(recipe.id);
                    addToast({
                        title: `Couldn't remove ${recipe.name}`,
                        description: err instanceof Error ? err.message : "Please try again",
                        color: "danger",
                    });
                });
        },
        [queryClient, userId],
    );

    const flush = useCallback(() => {
        clearTimeout(timer.current);
        const recipe = pendingRef.current;
        pendingRef.current = null;
        if (recipe) commit(recipe);
    }, [commit]);

    const remove = useCallback(
        (recipe: Recipe) => {
            flush();
            pendingRef.current = recipe;
            setPending(recipe);
            setHidden((h) => [...h, recipe.id]);
            timer.current = setTimeout(() => {
                setPending(null);
                flush();
            }, UNDO_MS);
        },
        [flush],
    );

    const undo = useCallback(() => {
        clearTimeout(timer.current);
        const recipe = pendingRef.current;
        pendingRef.current = null;
        setPending(null);
        if (recipe) unhide(recipe.id);
    }, []);

    // Leaving the page before the toast closes still removes the recipe.
    useEffect(() => flush, [flush]);

    return { hidden, pending, remove, undo };
}
