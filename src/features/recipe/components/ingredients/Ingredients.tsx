import { scaleQuantity, splitQuantity } from "../../utils/quantity";
import AddToListButton from "@/features/shopping/components/AddToListButton";
import { fitItem } from "@/features/shopping/utils/listText";

interface IngredientsProps {
    ingredients: string[];
    got: Set<number>;
    onToggle: (index: number) => void;
    factor: number;
    originalServings: number;
    /** The recipe the ingredients are for, so the shopping list can say where each came from. */
    recipeId: string;
}

export default function Ingredients({ ingredients, got, onToggle, factor, originalServings, recipeId }: IngredientsProps) {
    const gotCount = ingredients.filter((_, i) => got.has(i)).length;
    // What the cook hasn't ticked as "got", at the servings they're making.
    const toBuy = ingredients
        .filter((_, i) => !got.has(i))
        .map(line => {
            const { quantity, name } = splitQuantity(line);
            return { ...fitItem(name, scaleQuantity(quantity, factor)), recipeId };
        });
    const pct = ingredients.length ? (gotCount / ingredients.length) * 100 : 0;

    return (
        <section className="flex flex-[1_1_220px] flex-col gap-3.5 p-[clamp(20px,2.6vw,32px)]">
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="m-0 whitespace-nowrap font-display text-2xl font-normal">You’ll need</h2>
                <span className="text-label text-ink-muted">{gotCount} of {ingredients.length}</span>
            </div>
            {factor !== 1 && (
                // The steps are free text, so any amounts written in them stay as the recipe has them.
                <p className="m-0 text-label text-ink-muted">Amounts in the steps are for {originalServings} servings.</p>
            )}
            <div className="h-[3px] overflow-hidden rounded-[3px] bg-track" aria-hidden>
                <div
                    className="h-full rounded-[3px] bg-sage transition-[width] duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)]"
                    style={{ width: `${pct}%` }}
                />
            </div>
            <ul className="m-0 flex list-none flex-col p-0">
                {ingredients.map((line, i) => {
                    const on = got.has(i);
                    const split = splitQuantity(line);
                    const quantity = scaleQuantity(split.quantity, factor);
                    const { name } = split;
                    return (
                        <li key={i}>
                            <button
                                type="button"
                                data-ing=""
                                aria-pressed={on}
                                onClick={() => onToggle(i)}
                                className="grid w-full cursor-pointer grid-cols-[20px_minmax(0,1fr)] items-start gap-2.5 border-0 border-b border-dashed border-line bg-transparent py-[9px] text-left text-body text-ink"
                            >
                                <span
                                    aria-hidden
                                    className={`flex size-5 items-center justify-center rounded-[5px] border-[1.5px] text-xs text-paper transition-colors duration-200 ${on ? "border-sage bg-sage" : "border-ink bg-transparent"}`}
                                >
                                    {on ? "✓" : ""}
                                </span>
                                <span className={`relative justify-self-start leading-[1.35] transition-colors duration-200 ${on ? "text-placeholder" : "text-ink"}`}>
                                    {quantity && (
                                        <b className={`font-medium transition-colors duration-200 ${on ? "text-placeholder" : "text-primary"}`}>{quantity} </b>
                                    )}
                                    {name}
                                    <span
                                        aria-hidden
                                        className="absolute left-0 top-[52%] h-[1.5px] bg-placeholder transition-[width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                                        style={{ width: on ? "100%" : "0%" }}
                                    />
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
            <AddToListButton items={toBuy} variant="recipe" />
        </section>
    );
}
