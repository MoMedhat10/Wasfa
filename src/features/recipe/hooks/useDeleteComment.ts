import { useMutation, useQueryClient } from "@tanstack/react-query"
import { deleteComment } from "../services"
import { addToast } from "@/common/lib/toast"




/** `onSettled` runs after every delete, even when several overlap (per-call callbacks only fire for the last). */
export const useDeleteComment = (recipeId: string, onSettled?: (id: string) => void) => {
    const queryClient = useQueryClient();
    const {mutate: deleteReview , isPending} = useMutation({
        mutationFn: deleteComment,
        onSettled: (_data, _error, id) => onSettled?.(id),
        onSuccess: () => {
            addToast({
                title: "Success",
                description: "Comment deleted successfully",
                color: "success",
            })           
            // Returned so onSettled waits for the fresh list; the note stays "Removing…" until it's gone.
            return queryClient.invalidateQueries({
                queryKey: ["recipe", recipeId],
            })
            
        },
        onError: () => {
            addToast({
                title: "Error",
                description: "Failed to delete comment",
                color: "danger",
            })           
        }
    })

    return {deleteReview , isPending}
}