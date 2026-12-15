import { describe, expect, it } from "vitest";
import { Recipe } from "@/common/types/Recipe";
import { recipeJsonLd } from "./recipeJsonLd";

const recipe = (overrides: Partial<Recipe> = {}): Recipe => ({
    id: "42",
    name: "Koshari",
    description: "Rice, lentils and pasta",
    image: { url: "https://res.cloudinary.com/demo/image/upload/v1/koshari.jpg", public_id: "koshari" },
    rating: 0,
    cookTime: 45,
    servings: 4,
    ingredients: ["1 cup rice", "1 cup lentils"],
    instructions: ["Cook the rice", "Serve"],
    level: "Easy",
    premium: false,
    comments: [],
    ...overrides,
});

const review = (rating: number) => ({ id: String(rating), recipe: "42", user: "u", rating, body: "ok", username: "u", createdAt: "2026-01-01" });

describe("recipeJsonLd", () => {
    it("describes a free recipe as a schema.org Recipe", () => {
        expect(recipeJsonLd(recipe(), "https://wasfa.test/recipe/42")).toEqual({
            "@context": "https://schema.org",
            "@type": "Recipe",
            name: "Koshari",
            description: "Rice, lentils and pasta",
            url: "https://wasfa.test/recipe/42",
            image: ["https://res.cloudinary.com/demo/image/upload/c_fill,w_1200,h_630,g_auto,f_jpg,q_auto/v1/koshari.jpg"],
            recipeYield: "4 servings",
            totalTime: "PT45M",
            recipeIngredient: ["1 cup rice", "1 cup lentils"],
            recipeInstructions: [
                { "@type": "HowToStep", text: "Cook the rice" },
                { "@type": "HowToStep", text: "Serve" },
            ],
        });
    });

    it("adds the average rating when cooks have rated it", () => {
        const data = recipeJsonLd(recipe({ comments: [review(4), review(5)] }), "u") as { aggregateRating: object };

        expect(data.aggregateRating).toEqual({ "@type": "AggregateRating", ratingValue: 4.5, ratingCount: 2, bestRating: 5, worstRating: 1 });
    });

    it("leaves out a members' recipe, whose steps aren't public", () => {
        expect(recipeJsonLd(recipe({ premium: true }), "u")).toBeUndefined();
        expect(recipeJsonLd(recipe({ locked: true }), "u")).toBeUndefined();
    });

    it("leaves out the image when there is none", () => {
        expect(recipeJsonLd(recipe({ image: undefined as unknown as Recipe["image"] }), "u")).not.toHaveProperty("image");
    });
});
