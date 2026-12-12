import { PlanKey } from "@/features/profile/constants";

/** The recipe that sent the user to checkout, so the success page can hand it back. */
export interface PendingRecipe {
    id: string;
    name: string;
    image?: string;
}

/** What the user set off to buy, kept across the same-tab trip to Stripe and back. */
export interface PendingCheckout {
    plan: PlanKey;
    /** Their plan when they left, to show what changed. */
    fromPlan: PlanKey;
    recipe?: PendingRecipe;
}

const KEY = "wasfa:pending-checkout";

export const pendingCheckout = {
    save(value: PendingCheckout) {
        try {
            sessionStorage.setItem(KEY, JSON.stringify(value));
        } catch {
            // Storage can be unavailable (private mode, quota): the pages fall back to generic copy.
        }
    },
    read(): PendingCheckout | null {
        try {
            const raw = sessionStorage.getItem(KEY);
            const value = raw ? (JSON.parse(raw) as PendingCheckout) : null;
            return value?.plan && value.fromPlan ? value : null;
        } catch {
            return null;
        }
    },
    clear() {
        try {
            sessionStorage.removeItem(KEY);
        } catch {
            /* nothing to clear */
        }
    },
};
