import { Recipe } from "@/common/types/Recipe";
import Ingredients from "../ingredients/Ingredients";
import Instructions from "../instructions/Instructions";
import { maxServings } from "../../hooks/useServings";

interface RecipeCardProps {
    recipe: Recipe;
    got: Set<number>;
    done: Set<number>;
    onToggleIngredient: (index: number) => void;
    onToggleStep: (index: number) => void;
    onResetSteps: () => void;
    serves: number;
    onServes: (serves: number) => void;
    reduced: boolean;
}

const STEP =
    "flex size-8 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-ink bg-transparent p-0 text-base leading-none text-ink transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink print:hidden";

export default function RecipeCard({ recipe, got, done, onToggleIngredient, onToggleStep, onResetSteps, serves, onServes, reduced }: RecipeCardProps) {
    const original = recipe.servings;
    const factor = original > 0 ? serves / original : 1;
    return (
        <article
            data-recipe-card=""
            className="flex min-w-0 flex-[1_1_600px] flex-col overflow-hidden rounded-[4px] border-[1.5px] border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)] print:shadow-none"
        >
            <div className="grid grid-cols-1 border-b-[1.5px] border-ink sm:grid-cols-[minmax(0,1fr)_minmax(160px,34%)]">
                <div className="flex min-w-0 flex-col justify-center gap-3 p-[clamp(20px,3vw,36px)]">
                    <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">{recipe.level}</span>
                    <h1 className="m-0 text-balance font-display text-[clamp(44px,5.4vw,76px)] font-normal leading-[.95] tracking-[-.02em]">
                        {recipe.name}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 text-body text-ink-muted">
                        <span role="group" aria-label="Servings" className="flex items-center gap-2">
                            <button type="button" aria-label="Fewer servings" disabled={serves <= 1} onClick={() => onServes(serves - 1)} className={STEP}>−</button>
                            <span aria-live="polite" className="whitespace-nowrap">Serves {serves}</span>
                            <button type="button" aria-label="More servings" disabled={serves >= maxServings(original)} onClick={() => onServes(serves + 1)} className={STEP}>+</button>
                            {serves !== original && (
                                <button
                                    type="button"
                                    onClick={() => onServes(original)}
                                    className="cursor-pointer border-0 bg-transparent p-0 text-label text-primary underline hover:text-primary-hover print:hidden"
                                >
                                    Reset to {original}
                                </button>
                            )}
                        </span>
                        <span aria-hidden className="text-line-strong">·</span>
                        <span>{recipe.cookTime} min</span>
                    </div>
                    {recipe.description && (
                        <p className="m-0 max-w-[30em] text-pretty text-body leading-[1.55] text-ink-muted">{recipe.description}</p>
                    )}
                </div>
                <div className="relative min-h-[240px] overflow-hidden border-t-[1.5px] border-ink bg-wheat bg-[repeating-linear-gradient(135deg,rgba(50,42,37,.06)_0_2px,transparent_2px_12px)] sm:border-l-[1.5px] sm:border-t-0">
                    {recipe.image?.url && (
                        <img src={recipe.image.url} alt={recipe.name} className="absolute inset-0 size-full object-cover" />
                    )}
                </div>
            </div>

            <div className="flex flex-wrap">
                <Ingredients ingredients={recipe.ingredients} got={got} onToggle={onToggleIngredient} factor={factor} originalServings={original} recipeId={recipe.id} />
                <Instructions steps={recipe.instructions} done={done} onToggle={onToggleStep} onReset={onResetSteps} reduced={reduced} />
            </div>
        </article>
    );
}
