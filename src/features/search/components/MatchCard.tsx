import { Link } from "react-router-dom";
import { HATCH, tintFor } from "@/features/home/constants";
import { CARD_TILT } from "@/features/profile/constants";
import { cardHover } from "@/features/profile/hooks/useProfileMotion";
import { upgradePath } from "@/features/plans/upgradePath";
import { MatchRecipe } from "../types";
import { captionFor, CaptionTone, dotsFor } from "../utils/group";
import AddToListButton from "@/features/shopping/components/AddToListButton";
import { useShoppingViewer } from "@/features/shopping/hooks/useShoppingList";
import { fitItem } from "@/features/shopping/utils/listText";

/** A stable small number per recipe, so its tilt and tint don't change between renders. */
const seed = (id: string) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);

const CAPTION_INK: Record<CaptionTone, string> = {
    locked: "text-primary",
    ready: "text-[#4d6a41]",
    short: "text-primary-hover",
};

/** A recipe index card: what it is, how long it takes, and how much of it is already on the list. */
export default function MatchCard({ recipe, reduced }: { recipe: MatchRecipe; reduced: boolean }) {
    const n = seed(recipe.id);
    const tilt = CARD_TILT[n % CARD_TILT.length];
    const caption = captionFor(recipe);
    const to = recipe.locked ? upgradePath("recipe", recipe.id) : `/recipe/${recipe.id}`;
    const { userId, isAdmin } = useShoppingViewer();
    // A button can't sit inside a link, so "+ list" is the link's sibling, pinned over the caption row.
    const showAdd = Boolean(userId) && !isAdmin && !recipe.locked && recipe.missing.length > 0;
    const toBuy = showAdd ? recipe.missing.map(name => ({ ...fitItem(name), recipeId: recipe.id })) : [];

    return (
        <div
            data-card=""
            onMouseEnter={(e) => cardHover(e.currentTarget, true, tilt, reduced)}
            onMouseLeave={(e) => cardHover(e.currentTarget, false, tilt, reduced)}
            className="relative rounded-[4px] border-[1.5px] border-ink bg-paper text-ink shadow-[5px_5px_0_var(--color-ink)]"
            style={{ transform: `rotate(${tilt}deg)` }}
        >
            <Link
                to={to}
                className="relative flex flex-col text-ink no-underline outline-offset-4 outline-primary hover:text-ink focus-visible:outline-2"
            >
                <div
                    className="relative flex aspect-[16/10] items-end overflow-hidden border-b-[1.5px] border-ink p-2.5"
                    style={{ backgroundColor: tintFor(n), backgroundImage: HATCH, opacity: recipe.locked ? 0.45 : 1 }}
                >
                    {recipe.image?.url && (
                        <img src={recipe.image.url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                    )}
                </div>

                {recipe.premium && (
                    <span
                        className={`absolute right-2.5 top-2.5 whitespace-nowrap rounded-pill px-2.5 py-1 text-[11px] font-medium uppercase tracking-[.1em] text-canvas ${recipe.locked ? "bg-primary" : "bg-ink"}`}
                    >
                        {recipe.locked ? "Members · locked" : "Members"}
                    </span>
                )}

                <div className="flex flex-col gap-[7px] px-4 pb-4 pt-3.5">
                    <span className="font-display text-2xl leading-[1.05]">{recipe.name}</span>
                    <span className="text-sm text-ink-muted">
                        {recipe.cookTime} min · <span className="text-[#a8681f]">★ {recipe.rating ?? "New"}</span>
                    </span>
                    <div className={`mt-0.5 flex items-center gap-2.5 border-t border-dashed border-[#e0d4c4] pt-2 ${showAdd ? "pr-16" : ""}`}>
                        <span aria-hidden="true" className="flex flex-none gap-[3px]">
                            {dotsFor(recipe).map((have, i) => (
                                <span
                                    key={i}
                                    className={`size-[9px] rounded-full border-[1.5px] ${have ? "border-ink bg-ink" : "border-[#b9a996] bg-transparent"}`}
                                />
                            ))}
                        </span>
                        <span className={`min-w-0 truncate text-[13px] font-medium ${CAPTION_INK[caption.tone]}`}>{caption.text}</span>
                    </div>
                </div>
            </Link>
            {showAdd && (
                <div className="absolute bottom-3 right-3">
                    <AddToListButton items={toBuy} variant="card" />
                </div>
            )}
        </div>
    );
}
