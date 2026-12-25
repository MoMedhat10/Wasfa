import { useMutation, useQueryClient } from "@tanstack/react-query"
import { addComment } from "../services"
import { addToast } from "@/common/lib/toast"

export const useAddComment = (recipeId: string) => {
    const queryClient = useQueryClient()
    const { mutate: createComment, isPending } = useMutation({
        mutationFn: addComment,
        onSuccess: () => {
            addToast({
                title: 'Success',
                description: 'Note added',
                color: 'success'
            })
            // Returned so the mutation stays pending until the fresh list (with the new note) has arrived.
            return queryClient.invalidateQueries({
                queryKey: ['recipe', recipeId]
            })
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Failed to add comment',
                color: 'danger'
            })
        }
    })

    return { createComment, isPending }
}
