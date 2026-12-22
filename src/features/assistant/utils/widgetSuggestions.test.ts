import { describe, expect, it } from "vitest";
import { SUGGESTIONS } from "../constants";
import { widgetHeading, widgetSuggestions } from "./widgetSuggestions";

describe("widgetSuggestions", () => {
    it("names the recipe on a recipe page", () => {
        const prompts = widgetSuggestions("/recipe/r1", "Koshari");
        expect(prompts).toHaveLength(3);
        prompts.forEach((p) => expect(p).toContain("Koshari"));
        expect(widgetHeading("/recipe/r1", "Koshari")).toBe("Ask about Koshari");
    });

    it("falls back to the general prompts when the recipe isn't loaded", () => {
        expect(widgetSuggestions("/recipe/r1")).toBe(SUGGESTIONS);
        expect(widgetHeading("/recipe/r1")).toBeUndefined();
    });

    it("offers list prompts on the shopping list", () => {
        expect(widgetSuggestions("/shopping-list")).toEqual(["What can I cook with what’s on my list?", "Tidy up my shopping list"]);
    });

    it("starts with an ingredients prompt on search", () => {
        const prompts = widgetSuggestions("/search");
        expect(prompts[0]).toBe("What can I cook with eggs, tomatoes and onions?");
        expect(prompts).toHaveLength(3);
    });

    it("uses the general prompts elsewhere, and ignores a recipe name off the recipe page", () => {
        expect(widgetSuggestions("/", "Koshari")).toBe(SUGGESTIONS);
        expect(widgetHeading("/favorites", "Koshari")).toBeUndefined();
    });
});
