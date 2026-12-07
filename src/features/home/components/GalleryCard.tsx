import { Link } from "react-router-dom";
import { Recipe } from "@/common/types/Recipe";
import { getRecipeRating } from "@/common/utils/recipeRating";
import { HATCH, tintFor } from "../constants";

interface GalleryCardProps {
    recipe: Recipe;
    index: number;
}

export default function GalleryCard({ recipe, index }: GalleryCardProps) {
    return (
        <Link
            to={`/recipe/${recipe.id}`}
            data-card
            className="group flex flex-col gap-3 rounded-[20px] text-ink no-underline outline-none focus-visible:shadow-focus"
        >
            <div
                className="relative flex aspect-[4/3] items-end overflow-hidden rounded-[20px] p-3.5 transition-transform duration-300 group-hover:-translate-y-1"
                style={{ backgroundColor: tintFor(index), backgroundImage: HATCH }}
            >
                {recipe.image?.url && (
                    <img
                        src={recipe.image.url}
                        alt={recipe.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                )}
                {recipe.premium && (
                    <span className="absolute right-3 top-3 rounded-pill bg-ink px-2.5 py-1 text-xs text-wheat">Premium</span>
                )}
            </div>
            <div className="flex flex-col gap-1 px-1">
                <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 flex-1 font-display text-[22px] leading-[1.1]">{recipe.name}</span>
                    <span className="whitespace-nowrap text-sm text-amber">★ {getRecipeRating(recipe)}</span>
                </div>
                <span className="text-sm text-ink-muted">
                    {recipe.cookTime} min · serves {recipe.servings}
                </span>
            </div>
        </Link>
    );
}

export function GalleryCardSkeleton({ index }: { index: number }) {
    return (
        <div className="flex animate-pulse flex-col gap-3" aria-hidden>
            <div className="aspect-[4/3] rounded-[20px]" style={{ backgroundColor: tintFor(index), backgroundImage: HATCH }} />
            <div className="flex flex-col gap-2 px-1">
                <span className="h-6 w-2/3 rounded bg-surface-muted" />
                <span className="h-4 w-1/3 rounded bg-surface-muted" />
            </div>
        </div>
    );
}
