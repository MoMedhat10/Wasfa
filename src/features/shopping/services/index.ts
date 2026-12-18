import api from "@/common/api";
import { NewShoppingItem, ShoppingItem } from "../types";

type ListResponse = { items: ShoppingItem[] };

export const fetchList = async () => (await api.get<ListResponse>("/shopping-list")).data.items;

/** Names already on the list are merged on the server ("2 cups + 1 cup"). */
export const addItems = async (items: NewShoppingItem[]) =>
    (await api.post<ListResponse>("/shopping-list/items", { items })).data.items;

export const updateItem = async (id: string, changes: Partial<Pick<ShoppingItem, "checked" | "name" | "quantity">>) =>
    (await api.patch<ListResponse>(`/shopping-list/items/${id}`, changes)).data.items;

export const removeItem = async (id: string) => (await api.delete<ListResponse>(`/shopping-list/items/${id}`)).data.items;

/** Everything, or only what's ticked off. */
export const clearItems = async (checkedOnly: boolean) =>
    (await api.delete<ListResponse>("/shopping-list", { params: checkedOnly ? { checked: "true" } : {} })).data.items;
