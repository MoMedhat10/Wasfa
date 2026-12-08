import { NoteRecipe } from "./hooks/useFetchUser";

export type PlanKey = "FREE" | "BASIC" | "PRO";

interface PlanStyle {
    label: string;
    price: string;
    features: string[];
    /** Favourites the plan can keep (mirrors MAX_BASIC_RECIPES / MAX_PRO_RECIPES on the backend). */
    capacity: number;
    /** Ink colour of the "member" stamp on the library card. */
    stamp: string;
    panel: string;
    eyebrow: string;
    muted: string;
    tick: string;
    cta: string;
}

export const PLANS: Record<PlanKey, PlanStyle> = {
    FREE: {
        label: "Free",
        price: "$0 · forever",
        features: ["10 searches / month", "Basic recipes, ratings and community"],
        capacity: 0,
        stamp: "var(--color-ink)",
        panel: "bg-transparent text-ink",
        eyebrow: "text-primary",
        muted: "text-ink-muted",
        tick: "text-sage",
        cta: "bg-primary text-white hover:bg-primary-hover",
    },
    BASIC: {
        label: "Basic",
        price: "$9.99 / month",
        features: ["50 searches / month", "More premium recipes", "Advanced filters", "Save up to 10 favourites"],
        capacity: 10,
        stamp: "var(--color-sage)",
        panel: "bg-paper text-ink",
        eyebrow: "text-primary",
        muted: "text-ink-muted",
        tick: "text-sage",
        cta: "bg-ink text-canvas hover:bg-ink-dark",
    },
    PRO: {
        label: "Pro",
        price: "$19.99 / month",
        features: ["Unlimited searches", "All premium recipes", "Save up to 20 favourites"],
        capacity: 20,
        stamp: "var(--color-primary)",
        panel: "bg-ink text-canvas",
        eyebrow: "text-mustard",
        muted: "text-canvas/70",
        tick: "text-mustard",
        cta: "bg-mustard text-ink hover:bg-wheat",
    },
};

/** How many saved recipes and notes the profile shows. */
export const RECIPES_PREVIEW_COUNT = 4;
export const NOTES_PREVIEW_COUNT = 3

/** Seconds the Undo toast stays up before a removal is sent to the server. */
export const UNDO_MS = 5000;

export const CARD_TILT = [-1.4, 1, -0.6, 1.3, -1, 0.7];
export const NOTE_PAPER = ["#f6e3a8", "#fffdf8", "#efd9cc", "#e3e6d6"];
export const NOTE_TILT = [-2.2, 1.6, -1.1, 2, -1.6, 1.2];

export const stars = (rating: number) => {
    const r = Math.max(0, Math.min(5, Math.round(rating)));
    return "★".repeat(r) + "☆".repeat(5 - r);
};

/** The id and name of the recipe a note is on, or null when it is unknown (deleted). */
export const noteRecipe = (recipe: NoteRecipe): { id: string; name: string | null } | null => {
    if (!recipe) return null;
    if (typeof recipe === "string") return { id: recipe, name: null };
    const id = recipe.id ?? recipe._id;
    return id ? { id, name: recipe.name } : null;
};

/* ── Page textures ("kitchen table") ─────────────────────────────────────── */

const GRAIN_SVG =
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>" +
    "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/>" +
    "<feColorMatrix values='0 0 0 0 .2  0 0 0 0 .16  0 0 0 0 .14  0 0 0 .5 0'/></filter>" +
    "<rect width='100%' height='100%' filter='url(#n)' opacity='.14'/></svg>";

/** Faint paper grain laid over the whole page. */
export const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(GRAIN_SVG)}")`;

/** Terracotta gingham: crossed stripes double up where they meet, like a real tablecloth. */
export const GINGHAM =
    "repeating-linear-gradient(0deg, rgba(166,90,60,.07) 0 14px, transparent 14px 28px)," +
    "repeating-linear-gradient(90deg, rgba(166,90,60,.07) 0 14px, transparent 14px 28px)";

/** Soft top and bottom fade for the tablecloth band, so it has no hard edges. */
export const CLOTH_FADE = "linear-gradient(to bottom, transparent 0, #000 12%, #000 70%, transparent 100%)";

/** Kraft / cork board behind the notes: two speckle layers at odd sizes so the repeat doesn't show. */
export const KRAFT =
    "radial-gradient(rgba(50,42,37,.09) 1px, transparent 1.6px) 0 0 / 23px 23px," +
    "radial-gradient(rgba(50,42,37,.06) 1.2px, transparent 1.9px) 11px 7px / 37px 37px," +
    "#e9dac4";

/** Ruled index-card paper. */
export const RULED_SMALL = "repeating-linear-gradient(transparent 0 17px, #ece2d4 17px 18px)";

export const PIN_COLORS = ["var(--color-primary)", "var(--color-sage)", "var(--color-mustard)"];
