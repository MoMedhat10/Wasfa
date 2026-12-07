import { useLayoutEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RecipeCardError from "@/common/components/recipeErrorPage/RecipeCardError";
import { useInfiniteRecipes } from "../hooks/useInfiniteRecipes";
import { RecipeDefaults } from "../services";
import { filterType, sortByType, sortType } from "../types";
import GalleryCard, { GalleryCardSkeleton } from "./GalleryCard";

gsap.registerPlugin(ScrollTrigger);

interface HomeGalleryProps {
    /** Premium users get filters and sort; everyone gets "Show more". */
    isPremium: boolean;
    type: RecipeDefaults["type"];
    reduced: boolean;
}

const FILTERS: { value: filterType; label: string }[] = [
    { value: "all", label: "All" },
    { value: "quick", label: "Quick" },
    { value: "medium", label: "Medium" },
    { value: "long", label: "Long" },
    { value: "high-rated", label: "Top rated" },
];

const SORTS: { value: sortByType; label: string; order: sortType }[] = [
    { value: "name", label: "Name", order: "asc" },
    { value: "rating", label: "Rating", order: "desc" },
    { value: "cookTime", label: "Cook time", order: "asc" },
    { value: "servings", label: "Servings", order: "asc" },
];

const PAGE_SIZE = 6;

export default function HomeGallery({ isPremium, type, reduced }: HomeGalleryProps) {
    const [searchParams, setSearchParams] = useSearchParams();
    const filterBy = isPremium ? ((searchParams.get("filter") as filterType) || "all") : "all";
    const sortBy = isPremium ? ((searchParams.get("sortBy") as sortByType) || "name") : "name";
    const sortOrder = isPremium ? ((searchParams.get("sort") as sortType) || "asc") : "asc";

    const { recipes, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteRecipes({
        sortBy, sortType: sortOrder, filterBy, limit: PAGE_SIZE, ingredients: [], type,
    });

    const setParams = (next: Record<string, string>) => {
        setSearchParams((prev) => {
            const params = new URLSearchParams(prev);
            Object.entries(next).forEach(([k, v]) => params.set(k, v));
            params.delete("page");
            return params;
        }, { replace: true, preventScrollReset: true });
    };

    // Card entrance: first reveal on scroll, then re-stagger on filter/sort changes and "Show more".
    const gridRef = useRef<HTMLDivElement>(null);
    const ctxRef = useRef<gsap.Context | null>(null);
    const shown = useRef({ key: "", count: 0 });
    const key = [filterBy, sortBy, sortOrder].join("|");

    useLayoutEffect(() => {
        ctxRef.current = gsap.context(() => {}, gridRef);
        return () => {
            ctxRef.current?.revert();
            ctxRef.current = null;
        };
    }, []);

    useLayoutEffect(() => {
        const grid = gridRef.current;
        const ctx = ctxRef.current;
        if (!grid || !ctx || !recipes.length) return;
        const prev = shown.current;
        shown.current = { key, count: recipes.length };
        requestAnimationFrame(() => ScrollTrigger.refresh());
        if (reduced) return;

        const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-card]"));
        ctx.add(() => {
            if (!prev.count) {
                gsap.from(cards, {
                    y: 70, opacity: 0, rotation: 1.5, duration: 0.8, ease: "power3.out",
                    stagger: { each: 0.09, grid: "auto", from: "start" }, clearProps: "transform,opacity",
                    scrollTrigger: { trigger: grid, start: "top 85%", once: true },
                });
            } else if (prev.key !== key) {
                gsap.fromTo(cards, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power2.out", overwrite: true, clearProps: "transform,opacity" });
            } else if (recipes.length > prev.count) {
                gsap.fromTo(cards.slice(prev.count), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power2.out", overwrite: true, clearProps: "transform,opacity" });
            }
        });
    }, [recipes.length, key, reduced]);

    return (
        <section id="gallery" aria-labelledby="gallery-title" className="flex flex-col gap-7 px-[clamp(20px,4vw,56px)] pb-[72px] pt-[clamp(56px,8vw,112px)]">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div className="flex flex-col gap-1.5">
                    <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">This week</span>
                    <h2 id="gallery-title" className="m-0 font-display text-[clamp(34px,4vw,56px)] font-normal leading-none">Recipes worth cooking</h2>
                </div>
                {isPremium && (
                    <div className="flex flex-wrap items-center gap-2">
                        {FILTERS.map((f) => {
                            const on = filterBy === f.value;
                            return (
                                <button
                                    key={f.value}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setParams({ filter: f.value })}
                                    className={`cursor-pointer rounded-pill border-[1.5px] px-3.5 py-[7px] text-sm transition-colors ${on ? "border-ink bg-ink text-canvas" : "border-line-strong bg-transparent text-ink hover:border-ink"}`}
                                >
                                    {f.label}
                                </button>
                            );
                        })}
                        <label className="sr-only" htmlFor="gallery-sort">Sort recipes by</label>
                        <select
                            id="gallery-sort"
                            value={sortBy}
                            onChange={(e) => {
                                const s = SORTS.find((o) => o.value === e.target.value) ?? SORTS[0];
                                setParams({ sortBy: s.value, sort: s.order });
                            }}
                            className="cursor-pointer rounded-pill border-[1.5px] border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:shadow-focus"
                        >
                            {SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                    </div>
                )}
            </div>

            {isError ? (
                <RecipeCardError onRetry={() => refetch()} />
            ) : (
                <div ref={gridRef} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-[clamp(16px,2vw,28px)]">
                    {isPending
                        ? Array.from({ length: PAGE_SIZE }, (_, i) => <GalleryCardSkeleton key={i} index={i} />)
                        : recipes.map((r, i) => <GalleryCard key={r.id} recipe={r} index={i} />)}
                </div>
            )}

            {!isPending && !isError && recipes.length === 0 && (
                <div className="py-12 text-center text-ink-muted">Nothing matches that filter yet.</div>
            )}

            {hasNextPage && (
                <div className="flex justify-center">
                    <button
                        type="button"
                        data-magnet
                        disabled={isFetchingNextPage}
                        onClick={() => fetchNextPage()}
                        className="cursor-pointer rounded-pill border-[1.5px] border-ink bg-transparent px-6 py-[11px] text-[15px] text-ink transition-colors hover:bg-ink hover:text-canvas disabled:cursor-wait disabled:opacity-60"
                    >
                        {isFetchingNextPage ? "Loading…" : "Show more recipes"}
                    </button>
                </div>
            )}
        </section>
    );
}
