import { Recipe } from "@/common/types/Recipe";
import { ogImage } from "@/common/utils/ogImage";

/**
 * schema.org Recipe data, so search engines can show the recipe as a rich result.
 * Only for recipes everyone can read: a members' recipe's ingredients and steps aren't public.
 */
export function recipeJsonLd(recipe: Recipe, url: string): object | undefined {
    if (recipe.premium || recipe.locked) return undefined;

    const ratings = (recipe.comments ?? []).map(c => c.rating).filter(r => r > 0);
    const average = ratings.length ? +(ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : null;

    return {
        "@context": "https://schema.org",
        "@type": "Recipe",
        name: recipe.name,
        description: recipe.description,
        url,
        ...(recipe.image?.url && { image: [ogImage(recipe.image.url)] }),
        recipeYield: `${recipe.servings} servings`,
        totalTime: `PT${recipe.cookTime}M`,
        recipeIngredient: recipe.ingredients,
        recipeInstructions: recipe.instructions.map(text => ({ "@type": "HowToStep", text })),
        ...(average !== null && {
            aggregateRating: { "@type": "AggregateRating", ratingValue: average, ratingCount: ratings.length, bestRating: 5, worstRating: 1 },
        }),
    };
}
