import { Link } from "react-router-dom";
import { Recipe } from "@/common/types/Recipe";
import { PLANS, PlanKey } from "../constants";
import BoxCard from "./BoxCard";
import SectionHead from "./SectionHead";
import EmptyBox from "./EmptyBox";

interface RecipeBoxProps {
    plan: PlanKey;
    /** The newest saved recipes to show, newest first. */
    recipes: Recipe[];
    /** All saved recipes, minus any removed while their Undo is open. */
    savedCount: number;
    reduced: boolean;
    onRemove: (recipe: Recipe) => void;
}

const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-[clamp(24px,3vw,36px)]";

export default function RecipeBox({ plan, recipes, savedCount, reduced, onRemove }: RecipeBoxProps) {
    const canSave = plan !== "FREE";

    return (
        <section aria-labelledby="box-title" className="flex flex-col gap-[clamp(24px,3vw,36px)]">
            <SectionHead id="box-title" eyebrow="Recently saved" title="Your recipe box">
                {canSave && (
                    <div className="flex items-center gap-[18px]">
                        <span className="whitespace-nowrap text-sm text-ink-muted">{savedCount} of {PLANS[plan].capacity} cards</span>
                        <Link
                            to="/favorites"
                            className="flex items-center gap-2 whitespace-nowrap rounded-pill border-[1.5px] border-ink px-4 py-[9px] text-sm text-ink no-underline transition-colors outline-none hover:bg-ink hover:text-canvas focus-visible:shadow-focus"
                        >
                            All favourites <span aria-hidden>→</span>
                        </Link>
                    </div>
                )}
            </SectionHead>

            {canSave && recipes.length > 0 ? (
                <div className={GRID}>
                    {recipes.map((r) => (
                        <BoxCard key={r.id} recipe={r} reduced={reduced} onRemove={onRemove} />
                    ))}
                </div>
            ) : (
                <EmptyBox canSave={canSave} />
            )}
        </section>
    );
}
