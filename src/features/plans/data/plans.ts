import { PlanKey } from "@/features/profile/constants";

export const ORDER: PlanKey[] = ["FREE", "BASIC", "PRO"];

export interface PlanCardCopy {
    tagline: string;
    price: string;
    unit: string;
    headline: string;
    blurb: string;
    /** Resting tilt of the index card, in degrees. */
    tilt: number;
    /** Entrance tilt the card falls in from. */
    dropTilt: number;
}

export const CARD_COPY: Record<PlanKey, PlanCardCopy> = {
    FREE: { tagline: "Trying it out", price: "$0", unit: "forever", headline: "10 searches a day", blurb: "Basic recipes, ratings and community access.", tilt: -1.4, dropTilt: -9 },
    BASIC: { tagline: "Cooks most days", price: "$10", unit: "/ month", headline: "30 searches a day", blurb: "More premium recipes, advanced filters, save up to 10 favourites.", tilt: 0.6, dropTilt: 2 },
    PRO: { tagline: "Most popular", price: "$20", unit: "/ month", headline: "60 searches a day", blurb: "Every premium recipe, save up to 20 favourites, no ads.", tilt: 1.4, dropTilt: 9 },
};

/** Ingredient searches a day on each plan (the server enforces them; they reset at midnight Cairo time). */
export const SEARCHES_PER_DAY: Record<PlanKey | "GUEST", number> = { GUEST: 3, FREE: 10, BASIC: 30, PRO: 60 };

export type CompareRow = [label: string, free: string, basic: string, pro: string];

export const COMPARE_GROUPS: { group: string; rows: CompareRow[] }[] = [
    {
        group: "Cooking",
        rows: [
            ["Ingredient searches", "10 / day", "30 / day", "60 / day"],
            ["Premium recipes", "—", "More", "All"],
            ["Recipe filters", "Basic", "Advanced", "All advanced"],
            ["Ratings & community", "✓", "✓", "✓"],
        ],
    },
    { group: "Recipe box", rows: [["Saved favourites", "—", "Up to 10", "Up to 20"]] },
    {
        group: "Extras",
        rows: [
            ["Ads", "Shown", "Shown", "None"],
            ["Support", "Email", "Priority email", "Priority email"],
            ["Early access to new features", "—", "—", "✓"],
        ],
    },
];

/** Rows whose value differs between two plans, for the switch dialog. */
export function planDiff(from: PlanKey, to: PlanKey) {
    const f = ORDER.indexOf(from) + 1;
    const t = ORDER.indexOf(to) + 1;
    return COMPARE_GROUPS.flatMap((g) => g.rows)
        .filter((r) => r[f] !== r[t])
        .map((r) => ({ label: r[0], from: r[f], to: r[t] }));
}
