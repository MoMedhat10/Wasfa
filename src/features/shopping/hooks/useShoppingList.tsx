import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addToast } from "@/common/lib/toast";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";
import { apiMessage } from "@/features/auth/utils/apiError";
import { addItems, clearItems, fetchList, removeItem, updateItem } from "../services";
import { NewShoppingItem, ShoppingItem } from "../types";

/** Who owns the list: the signed-in user, or null for guests (who have none). */
export function useShoppingViewer() {
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    return { userId: decoded?._id ?? null, isAdmin: !!decoded?.isAdmin };
}

const failed = (err: unknown) => addToast({ title: "Shopping list", description: apiMessage(err), color: "danger" });

/**
 * The signed-in user's shopping list. Every change answers with the whole list, which goes
 * straight into the cache; ticking an item off shows at once and is undone if the save fails.
 */
export default function useShoppingList() {
    const { userId } = useShoppingViewer();
    const queryClient = useQueryClient();
    const key = ["shopping-list", userId];
    const setItems = (items: ShoppingItem[]) => queryClient.setQueryData(key, items);

    const list = useQuery({ queryKey: key, queryFn: fetchList, enabled: !!userId });

    const add = useMutation({
        mutationFn: addItems,
        onSuccess: (items, added) => {
            setItems(items);
            addToast({
                title: `Added ${added.length} to your shopping list`,
                color: "success",
                endContent: <Link to="/shopping-list" className="whitespace-nowrap text-sm font-medium text-primary underline">View list</Link>,
            });
        },
        onError: failed,
    });

    const toggle = useMutation({
        mutationFn: ({ id, checked }: { id: string; checked: boolean }) => updateItem(id, { checked }),
        onMutate: async ({ id, checked }) => {
            await queryClient.cancelQueries({ queryKey: key });
            const previous = queryClient.getQueryData<ShoppingItem[]>(key);
            if (previous) setItems(previous.map(i => (i.id === id ? { ...i, checked } : i)));
            return { previous };
        },
        onError: (err, _vars, context) => {
            if (context?.previous) setItems(context.previous);
            failed(err);
        },
        onSuccess: setItems,
    });

    const remove = useMutation({ mutationFn: removeItem, onSuccess: setItems, onError: failed });
    const clear = useMutation({ mutationFn: clearItems, onSuccess: setItems, onError: failed });

    return {
        signedIn: !!userId,
        items: list.data ?? [],
        isLoading: list.isPending && !!userId,
        isError: list.isError,
        refetch: list.refetch,
        addToList: (items: NewShoppingItem[]) => add.mutate(items),
        adding: add.isPending,
        toggle: (id: string, checked: boolean) => toggle.mutate({ id, checked }),
        remove: (id: string) => remove.mutate(id),
        clear: (checkedOnly: boolean) => clear.mutate(checkedOnly),
        clearing: clear.isPending,
    };
}
