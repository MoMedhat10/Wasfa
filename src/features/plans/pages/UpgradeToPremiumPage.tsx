import { useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchRecipeById } from "@/features/recipe/services";
import { Recipe } from "@/common/types/Recipe";
import IngredientDots from "@/features/auth/components/ui/IngredientDots";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import CheckoutShell from "../components/checkout/CheckoutShell";
import RecipeThumb from "../components/checkout/RecipeThumb";
import { pill, TEXT_LINK } from "../components/checkout/buttons";
import { AGENT_MESSAGES_PER_DAY, CARD_COPY, SEARCHES_PER_DAY } from "../data/plans";
import { PlanTitle, useSubscribe } from "../hooks/useSubscribe";
import useCheckoutMotion from "../hooks/useCheckoutMotion";
import { GateReason } from "../upgradePath";
import { assistantEnabled } from "@/features/assistant/flag";

/** Reasons other than a locked recipe; anything else in the URL reads as "recipe" ("assistant" too, while it's switched off). */
const OTHER_REASONS: GateReason[] = ["favorites", "searches", ...(assistantEnabled ? (["assistant"] as const) : [])];

/** The gates about a daily allowance: Basic members move up to Pro, and Pro members have nothing to open. */
const DAILY_REASONS: GateReason[] = ["searches", "assistant"];

const TITLES: Record<GateReason, string> = {
    recipe: "Members’ recipe",
    favorites: "Keep your favourites",
    searches: "Search more every day",
    assistant: "Chat more every day",
};

const EYEBROWS: Record<GateReason, string> = {
    recipe: "Members’ recipe",
    favorites: "Recipe box",
    searches: "Daily searches",
    assistant: "Daily messages",
};

/**
 * The premium gate. Says what was blocked (a members' recipe, the recipe box on Free,
 * the day's searches or assistant messages) and offers the cheapest plan that opens it, straight to checkout.
 */
export default function UpgradeToPremiumPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const asked = params.get("reason") as GateReason | null;
    const reason: GateReason = asked && OTHER_REASONS.includes(asked) ? asked : "recipe";
    const id = reason === "recipe" ? params.get("id") : null;
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const { subscribe, loading, plan, user, isLoggedIn, userLoading, hasLiveSubscription } = useSubscribe();

    // Same query as the recipe page: for a locked recipe the API sends a preview.
    const { data: recipe, isLoading: recipeLoading } = useQuery<Recipe>({
        queryKey: ["recipe", id],
        queryFn: () => fetchRecipeById(id!),
        enabled: !!id,
        retry: false,
    });

    const ready = !userLoading && !(id && recipeLoading);
    useMagnet(reduced);
    useCheckoutMotion(rootRef, ready ? reason : null, reduced);

    useDocumentMeta({ title: TITLES[reason] });

    // Nothing to unlock any more (they paid, or the recipe isn't premium): send them on.
    const member = user?.subscription?.status === "active";
    if (reason === "favorites" && isLoggedIn && !userLoading && plan !== "FREE") return <Navigate to="/favorites" replace />;
    if (reason === "searches" && isLoggedIn && !userLoading && plan === "PRO") return <Navigate to="/search" replace />;
    if (reason === "assistant" && isLoggedIn && !userLoading && plan === "PRO") return <Navigate to="/assistant" replace />;
    if (recipe && (!recipe.premium || (member && !recipe.locked))) return <Navigate to={`/recipe/${recipe.id}`} replace />;

    const goBack = () => {
        // react-router keeps the history index in history.state; with nothing behind us, go Home.
        if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
        else navigate("/");
    };

    const basic = `${CARD_COPY.BASIC.price}`;
    // A Basic member out of searches or messages moves up to Pro; everyone else starts with Basic.
    const target: PlanTitle = DAILY_REASONS.includes(reason) && plan === "BASIC" ? "Pro" : "Basic";
    const busy = loading !== null;
    // Past-due or trialing plans hold a subscription that isn't active: subscribe() sends them to billing.
    const primaryLabel = busy
        ? hasLiveSubscription ? "Opening billing…" : "Opening checkout…"
        : hasLiveSubscription
            ? target === "Pro" && plan === "BASIC" ? "Switch to Pro ↗" : "Update billing ↗"
            : `Start ${target} · ${target === "Pro" ? CARD_COPY.PRO.price : basic} / mo`;

    const title = reason === "favorites"
        ? "Keep the recipes you love."
        : reason === "searches"
            ? "Search more every day."
            : reason === "assistant"
                ? "Chat more every day."
                : recipe ? `${recipe.name} is for members.` : "This recipe is for members.";

    return (
        <CheckoutShell
            rootRef={rootRef}
            eyebrow={EYEBROWS[reason]}
            aside={`Basic ${basic} · Pro ${CARD_COPY.PRO.price}`}
            title={ready ? title : "One moment…"}
        >
            {!ready ? (
                <p data-in="" role="status" className="m-0 flex items-center gap-3 text-body text-ink-muted">
                    <IngredientDots tone="dark" /> Checking what you can open.
                </p>
            ) : (
                <>
                    <div className="flex flex-wrap-reverse items-center gap-[clamp(20px,3vw,28px)]">
                        <div className="flex min-w-[220px] flex-1 flex-col gap-3.5">
                            <p data-in="" className="m-0 text-body text-ink-muted [text-wrap:pretty]">
                                {reason === "favorites"
                                    ? "Save recipes to your own box and find them in one place: up to 10 on Basic, 20 on Pro."
                                    : reason === "searches"
                                        ? `Basic gives you ${SEARCHES_PER_DAY.BASIC} ingredient searches a day, Pro ${SEARCHES_PER_DAY.PRO}. Searching the same list again is always free, and your count resets at midnight (Cairo time).`
                                        : reason === "assistant"
                                            ? `Basic gives you ${AGENT_MESSAGES_PER_DAY.BASIC} assistant messages a day, Pro ${AGENT_MESSAGES_PER_DAY.PRO}. Approving or rejecting a change is always free, and your count resets at midnight (Cairo time).`
                                            : "Basic or Pro unlocks it, along with every other members’ recipe."}
                            </p>
                            {reason === "recipe" && recipe && recipe.ingredients.length > 0 && (
                                <IngredientPeek ingredients={recipe.ingredients} />
                            )}
                        </div>
                        {reason === "favorites" ? (
                            <EmptySlots />
                        ) : reason === "searches" ? (
                            <DailyTally perDay={SEARCHES_PER_DAY} />
                        ) : reason === "assistant" ? (
                            <DailyTally perDay={AGENT_MESSAGES_PER_DAY} />
                        ) : (
                            <RecipeThumb name={recipe?.name ?? "Members’ recipe"} image={recipe?.image?.url} badge="Members" tilt={-2} />
                        )}
                    </div>

                    <div data-in="" className="flex flex-wrap items-center gap-2.5">
                        {isLoggedIn ? (
                            <button
                                type="button"
                                data-magnet={busy ? undefined : ""}
                                aria-busy={busy || undefined}
                                disabled={busy}
                                onClick={() => subscribe(target, recipe ? { recipe: { id: recipe.id, name: recipe.name, image: recipe.image?.url } } : undefined)}
                                className={pill("primary", busy)}
                            >
                                {busy && <IngredientDots />}
                                {primaryLabel}
                            </button>
                        ) : (
                            <Link to="/login" data-magnet="" className={pill("primary")}>Sign in to continue</Link>
                        )}
                        <Link to="/plans" className={pill("outline")}>Compare plans</Link>
                        <button type="button" onClick={goBack} className={`${TEXT_LINK} ml-1`}>← Back</button>
                    </div>
                </>
            )}
        </CheckoutShell>
    );
}

/** The first few ingredients, fading out: what's on the other side of the gate. */
function IngredientPeek({ ingredients }: { ingredients: string[] }) {
    const shown = ingredients.slice(0, 3);
    return (
        <ul data-in="" aria-label="First ingredients" className="m-0 flex list-none flex-col gap-1 border-t border-dashed border-line-strong p-0 pt-2.5 text-sm">
            {shown.map((item, i) => (
                <li key={item} className="flex items-center gap-2.5" style={{ opacity: 1 - i * 0.28 }}>
                    <span aria-hidden className="h-3 w-3 shrink-0 rounded-[2px] border-[1.5px] border-ink" />
                    {item}
                </li>
            ))}
            <li aria-hidden className="pl-[22px] text-ink-subtle opacity-50">…</li>
        </ul>
    );
}

/** Three empty card slots in a box: the favourites the Free plan can't keep. */
function EmptySlots() {
    return (
        <div data-in="" aria-hidden className="mx-auto flex w-[min(200px,100%)] shrink-0 gap-2 rounded-[4px] border-[1.5px] border-ink bg-sand/60 p-3">
            {[0, 1, 2].map((i) => (
                <span key={i} className="aspect-[3/4] flex-1 rounded-[3px] border-[1.5px] border-dashed border-line-strong bg-paper/70" />
            ))}
        </div>
    );
}

/** A daily allowance on each plan (searches or assistant messages), as bars on a card: what upgrading adds. */
function DailyTally({ perDay }: { perDay: Record<"FREE" | "BASIC" | "PRO", number> }) {
    const rows: [string, number][] = [["Free", perDay.FREE], ["Basic", perDay.BASIC], ["Pro", perDay.PRO]];
    return (
        <div data-in="" aria-hidden className="mx-auto flex w-[min(220px,100%)] shrink-0 flex-col gap-2.5 rounded-[4px] border-[1.5px] border-ink bg-paper p-3.5">
            {rows.map(([label, n]) => (
                <div key={label} className="flex flex-col gap-1">
                    <span className="flex justify-between text-xs text-ink-muted"><span>{label}</span><span>{n} / day</span></span>
                    <span className="h-2 rounded-[2px] bg-primary" style={{ width: `${(n / perDay.PRO) * 100}%` }} />
                </div>
            ))}
        </div>
    );
}
