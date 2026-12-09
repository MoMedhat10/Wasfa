import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Recipe } from "@/common/types/Recipe";
import { getRecipeRating } from "@/common/utils/recipeRating";
import { HATCH, tintFor } from "@/features/home/constants";
import { CARD_TILT } from "../constants";
import { cardDrop, cardHover } from "../hooks/useProfileMotion";

interface BoxCardProps {
    recipe: Recipe;
    reduced: boolean;
    onRemove: (recipe: Recipe) => void;
}

/** A stable small number per recipe, so its tilt and tint don't change between renders. */
const seed = (id: string) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);

const RULED = "repeating-linear-gradient(transparent 0 27px, #efe6da 27px 28px)";

export default function BoxCard({ recipe, reduced, onRemove }: BoxCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const n = seed(recipe.id);
    const tilt = CARD_TILT[n % CARD_TILT.length];
    const [dropping, setDropping] = useState(false);

    const removeCard = () => {
        if (dropping) return;
        setDropping(true);
        cardDrop(ref.current, reduced, () => onRemove(recipe));
    };

    return (
        <div
            ref={ref}
            data-box=""
            data-card=""
            onMouseEnter={(e) => cardHover(e.currentTarget, true, tilt, reduced)}
            onMouseLeave={(e) => cardHover(e.currentTarget, false, tilt, reduced)}
            className="relative flex flex-col rounded-[4px] border-[1.5px] border-ink bg-paper text-ink shadow-[5px_5px_0_var(--color-ink)] outline-offset-4 outline-primary has-[a:focus-visible]:outline-2"
            style={{ transform: `rotate(${tilt}deg)` }}
        >
            <div
                className="relative flex aspect-[16/10] items-end overflow-hidden border-b-[1.5px] border-ink p-2.5"
                style={{ backgroundColor: tintFor(n), backgroundImage: HATCH }}
            >
                {recipe.image?.url && (
                    <img src={recipe.image.url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                )}
            </div>

            <div className="flex flex-col gap-1.5 px-4 pb-4 pt-3.5" style={{ backgroundImage: RULED }}>
                <div className="flex justify-between gap-2 text-[11px] font-medium uppercase tracking-[.14em]">
                    <span className="text-primary">{recipe.level}</span>
                    {recipe.premium && <span className="whitespace-nowrap tracking-[.06em] text-ink-subtle">Premium</span>}
                </div>
                {/* The link covers the whole card; the remove button sits above it. */}
                <Link
                    to={`/recipe/${recipe.id}`}
                    className="font-display text-[26px] leading-[1.05] text-ink no-underline outline-none after:absolute after:inset-0 after:content-['']"
                >
                    {recipe.name}
                </Link>
                <span className="text-sm text-ink-muted">
                    {recipe.cookTime} min · <span className="text-amber">★ {getRecipeRating(recipe)}</span>
                </span>
            </div>

            <button
                type="button"
                aria-label={`Remove ${recipe.name} from your recipe box`}
                title="Remove from box"
                disabled={dropping}
                onClick={removeCard}
                className="absolute right-2.5 top-2.5 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-ink bg-paper p-0 text-base leading-none text-primary transition-colors outline-none hover:bg-primary hover:text-paper focus-visible:shadow-focus"
            >
                ♥
            </button>
        </div>
    );
}
