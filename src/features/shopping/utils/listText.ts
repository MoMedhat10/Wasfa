import { ShoppingItem } from "../types";

/** A plain-text list for messages: what's still to buy, one per line ("• 2 cups rice"). */
export function listText(items: ShoppingItem[]): string {
    const toBuy = items.filter(i => !i.checked);
    if (!toBuy.length) return "Nothing left to buy.";
    return ["Shopping list", ...toBuy.map(i => `• ${i.quantity ? `${i.quantity} ` : ""}${i.name}`)].join("\n");
}

/** Recipe lines are free text: keep what goes on the list within what the API accepts. */
export const fitItem = (name: string, quantity = "") => ({ name: name.trim().slice(0, 60), quantity: quantity.trim().slice(0, 40) });
