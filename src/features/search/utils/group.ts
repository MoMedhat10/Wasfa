import { MatchRecipe, SortKey } from "../types";

export const SORTS: { key: SortKey; label: string }[] = [
    { key: "match", label: "Best match" },
    { key: "quick", label: "Quickest first" },
    { key: "rating", label: "Top rated" },
];

const total = (r: MatchRecipe) => r.haveCount + r.missingCount;
const rated = (r: MatchRecipe) => r.rating ?? 0;

const COMPARE: Record<SortKey, (a: MatchRecipe, b: MatchRecipe) => number> = {
    match: (a, b) => b.haveCount / total(b) - a.haveCount / total(a) || rated(b) - rated(a),
    quick: (a, b) => a.cookTime - b.cookTime,
    rating: (a, b) => rated(b) - rated(a),
};

export interface MatchGroups {
    /** Everything is on the list. */
    now: MatchRecipe[];
    /** One ingredient short. */
    one: MatchRecipe[];
    /** Two or more to buy. */
    more: MatchRecipe[];
    /** All of them, sorted. */
    all: MatchRecipe[];
}

export function groupMatches(recipes: MatchRecipe[], sort: SortKey): MatchGroups {
    const all = [...recipes].sort(COMPARE[sort]);
    return {
        all,
        now: all.filter(r => r.missingCount === 0),
        one: all.filter(r => r.missingCount === 1),
        more: all.filter(r => r.missingCount > 1),
    };
}

/** "rice", "rice or onion", "rice, onion or eggs". */
export const joinOr = (a: string[]) => (a.length < 2 ? a[0] ?? "" : `${a.slice(0, -1).join(", ")} or ${a[a.length - 1]}`);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The results heading and the line under it. */
export function headlineFor(list: string[], g: MatchGroups | null, state: "ready" | "loading" | "error" | "limit"): { headline: string; sub: string } {
    if (!list.length) {
        return { headline: "Start with what’s in the fridge.", sub: "Write down a few ingredients, press Search, and we’ll show what you can cook. Or start from one of these." };
    }
    if (state === "limit") return { headline: `Cooking with ${joinOr(list).replace(/ or /, " and ")}.`, sub: "Today’s searches are used up." };
    if (state === "error") return { headline: `Cooking with ${joinOr(list).replace(/ or /, " and ")}.`, sub: "We couldn’t fetch recipes just now." };
    if (state === "loading" || !g) return { headline: "Finding recipes…", sub: `Looking for dishes with ${joinOr(list)}.` };
    if (!g.all.length) {
        return { headline: `Nothing uses ${joinOr(list)} yet.`, sub: "Our cooks haven’t written one with these. Swap one out, or try a combination below." };
    }
    // Headline counts only what this cook can open; locked recipes are flagged separately.
    const open = (a: MatchRecipe[]) => a.filter(r => !r.locked).length;
    const sub = `${plural(g.all.length, "recipe uses", "recipes use")} something on your list.`;
    const now = open(g.now), one = open(g.one), more = open(g.more);
    if (now) return { headline: `You can cook ${plural(now, "thing", "things")} tonight.`, sub };
    if (one) return { headline: `One ingredient away from ${plural(one, "dish", "dishes")}.`, sub };
    return { headline: `A short shop from ${plural(more || g.all.length, "dish", "dishes")}.`, sub };
}

export interface Pair {
    label: string;
    hint: string;
}

/** "One more thing unlocks": the missing ingredient shared by the most one-short recipes. */
export function pairsFor(one: MatchRecipe[], max = 4): Pair[] {
    const by = new Map<string, string[]>();
    one.filter(r => !r.locked && r.missing[0]).forEach(r => {
        const m = r.missing[0];
        by.set(m, [...(by.get(m) ?? []), r.name]);
    });
    return [...by]
        .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
        .slice(0, max)
        .map(([label, names]) => ({ label, hint: names.length === 1 ? names[0] : `${names.length} dishes` }));
}

export type CaptionTone = "locked" | "ready" | "short";

/** The line at the foot of a card. */
export function captionFor(r: MatchRecipe): { text: string; tone: CaptionTone } {
    if (r.locked) return { text: "Unlock with a plan →", tone: "locked" };
    if (!r.missingCount) return { text: `All ${total(r)} on your list`, tone: "ready" };
    const extra = r.missing.length - 2;
    return { text: `Need ${r.missing.slice(0, 2).join(", ")}${extra > 0 ? ` +${extra}` : ""}`, tone: "short" };
}

/** One dot per ingredient (staples left out): filled for what's on the list, hollow for what isn't. */
export const dotsFor = (r: MatchRecipe): boolean[] =>
    [...Array(r.haveCount).fill(true), ...Array(r.missingCount).fill(false)];
