import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { Recipe } from "@/common/types/Recipe";
import { getRecipeRating } from "@/common/utils/recipeRating";
import { useRecipes } from "../hooks/useRecipes";
import { RecipeDefaults } from "../services";
import { HATCH, tintFor } from "../constants";

interface HeroDeckProps {
    type: RecipeDefaults["type"];
    reduced: boolean;
    onBrowse: () => void;
}

const SLOTS = [3, 2, 1, 0];
const SWIPE_DISTANCE = 110;

const slotOffset = (slot: number) =>
    `translate(${slot * 16}px, ${slot * -12}px) rotate(${slot * 3.5}deg) scale(${1 - slot * 0.04})`;

/** "Can't decide?" hero: a draggable stack of top-rated recipes. */
export default function HeroDeck({ type, reduced, onBrowse }: HeroDeckProps) {
    const navigate = useNavigate();
    const { data, isPending } = useRecipes({ sortBy: "rating", sortType: "desc", filterBy: "all", limit: 12, page: 1, ingredients: [], type });
    const recipes: Recipe[] = data?.recipes ?? [];
    const count = recipes.length;

    const [deck, setDeck] = useState(0);
    const scopeRef = useRef<HTMLElement>(null);
    const topRef = useRef<HTMLDivElement>(null);
    const flying = useRef(false);
    const drag = useRef<{ x0: number } | null>(null);

    const top = count ? recipes[deck % count] : null;

    // Copy entrance.
    useLayoutEffect(() => {
        if (reduced) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-intro]", { y: 28, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" });
        }, scopeRef);
        return () => ctx.revert();
    }, [reduced]);

    // Deal the cards in once recipes arrive.
    const ready = count > 0;
    useLayoutEffect(() => {
        if (!ready || reduced) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-slot]", { y: 60, opacity: 0, rotation: (i) => (i - 1.5) * 6, duration: 0.8, stagger: 0.08, delay: 0.2, ease: "back.out(1.4)", clearProps: "transform,opacity" });
        }, scopeRef);
        return () => ctx.revert();
    }, [ready, reduced]);

    // After the top card flew away: put the (reused) top node back and settle the stack.
    useLayoutEffect(() => {
        if (!flying.current) return;
        if (topRef.current) gsap.set(topRef.current, { x: 0, rotation: 0, opacity: 1 });
        if (!reduced && scopeRef.current) {
            gsap.from(scopeRef.current.querySelectorAll("[data-slot]"), { y: 14, scale: 0.97, duration: 0.45, stagger: 0.05, ease: "power2.out", clearProps: "transform" });
        }
        flying.current = false;
    }, [deck, reduced]);

    const deckNext = (dir = 1) => {
        const el = topRef.current;
        if (!el || flying.current || count < 2) return;
        flying.current = true;
        const done = () => setDeck((d) => d + 1);
        if (reduced) return done();
        gsap.to(el, { x: dir * 560, rotation: dir * 20, opacity: 0, duration: 0.4, ease: "power2.in", onComplete: done });
    };

    const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (flying.current) return;
        drag.current = { x0: e.clientX };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.style.cursor = "grabbing";
    };
    const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x0;
        gsap.set(e.currentTarget, { x: dx, rotation: dx / 18 });
    };
    const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        e.currentTarget.style.cursor = "grab";
        const dx = e.clientX - d.x0;
        if (Math.abs(dx) > SWIPE_DISTANCE) deckNext(Math.sign(dx));
        else gsap.to(e.currentTarget, { x: 0, rotation: 0, duration: reduced ? 0 : 0.6, ease: "elastic.out(1,0.5)" });
    };

    const visibleSlots = SLOTS.filter((slot) => slot < Math.min(4, Math.max(count, isPending ? 4 : 0)));

    return (
        <section
            ref={scopeRef}
            aria-label="Tonight's shortlist"
            className="grid grid-cols-1 items-center overflow-x-clip gap-[clamp(24px,4vw,64px)] px-[clamp(20px,4vw,56px)] pb-[clamp(48px,8vw,96px)] pt-[clamp(32px,6vw,72px)] lg:min-h-[calc(100vh-110px)] lg:grid-cols-2 lg:py-[clamp(24px,3vw,48px)]"
        >
            <div className="flex flex-col gap-[22px]">
                <span data-intro className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Tonight’s shortlist</span>
                <h1 data-intro className="m-0 font-display text-[clamp(48px,6.6vw,104px)] font-normal leading-[1.02] tracking-[-.025em] lg:leading-[.96] text-balance">
                    Can’t decide? Swipe till it sounds good.
                </h1>
                <p data-intro className="m-0 max-w-[28em] text-[clamp(16px,1.4vw,19px)] leading-normal text-ink-muted">
                    Recipes picked from what most kitchens already have. Drag the card, or use the buttons.
                </p>
                <div data-intro className="flex flex-wrap gap-2.5">
                    <button
                        type="button"
                        data-magnet
                        onClick={() => deckNext(1)}
                        disabled={count < 2}
                        className="cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-6 py-3.5 text-[15px] text-ink transition-colors hover:bg-ink hover:text-canvas disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Not tonight
                    </button>
                    <button
                        type="button"
                        data-magnet
                        onClick={() => (top ? navigate(`/recipe/${top.id}`) : onBrowse())}
                        className="max-w-full cursor-pointer truncate rounded-pill bg-primary px-6 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-primary-hover"
                    >
                        {top ? `Cook ${top.name} →` : "Browse recipes →"}
                    </button>
                </div>
            </div>

            <div className="relative mt-10 flex h-[400px] items-center justify-center sm:h-[460px] lg:mt-0 lg:h-[min(70vh,600px)] lg:min-h-[420px]" role="group" aria-label="Recipe cards">
                {visibleSlots.map((slot) => {
                    const idx = deck + slot;
                    const recipe = count ? recipes[idx % count] : null;
                    const isTop = slot === 0;
                    return (
                        <div key={slot} className="absolute w-[min(78%,360px)]" style={{ transform: slotOffset(slot), zIndex: 10 - slot }} aria-hidden={!isTop}>
                            <div
                                ref={isTop ? topRef : undefined}
                                data-slot={slot}
                                onPointerDown={isTop && recipe ? onDown : undefined}
                                onPointerMove={isTop ? onMove : undefined}
                                onPointerUp={isTop ? onUp : undefined}
                                onPointerCancel={isTop ? onUp : undefined}
                                className={`touch-pan-y select-none rounded-[24px] bg-surface p-2.5 shadow-[0_18px_50px_rgba(50,42,37,.14)] ${isTop && recipe ? "cursor-grab" : ""}`}
                            >
                                <div
                                    className={`relative flex aspect-[4/3.4] items-end overflow-hidden rounded-[16px] p-3 ${recipe ? "" : "animate-pulse"}`}
                                    style={{ backgroundColor: tintFor(idx), backgroundImage: HATCH }}
                                >
                                    {recipe?.image?.url && (
                                        <img src={recipe.image.url} alt={isTop ? recipe.name : ""} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                                    )}
                                    {recipe && (
                                        <span className="absolute left-3 top-3 rounded-pill bg-canvas px-2.5 py-1 text-xs text-amber">★ {getRecipeRating(recipe)}</span>
                                    )}
                                </div>
                                <div className="flex flex-col gap-1 px-2 pb-2 pt-3.5">
                                    {recipe ? (
                                        <>
                                            <span className="font-display text-[28px] leading-[1.05]">{recipe.name}</span>
                                            <span className="truncate text-sm text-ink-muted">
                                                {recipe.cookTime} min · serves {recipe.servings} · {recipe.ingredients.slice(0, 3).join(", ")}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="h-7 w-2/3 rounded bg-surface-muted" />
                                            <span className="h-4 w-1/2 rounded bg-surface-muted" />
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                {!isPending && !count && (
                    <p className="text-ink-muted">No recipes yet — check back soon.</p>
                )}
            </div>
        </section>
    );
}
