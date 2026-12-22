import { matchPath } from "react-router-dom";
import { SUGGESTIONS } from "../constants";

/**
 * The widget's empty-state prompts for the page the user is on (FD-046). They're ordinary messages: the recipe is named in the text,
 * and the assistant's tools find it by name, so the backend needs no page context.
 */
export function widgetSuggestions(pathname: string, recipeName?: string): readonly string[] {
    if (matchPath("/recipe/:id", pathname) && recipeName) {
        return [
            `What can I use instead of an ingredient in ${recipeName}?`,
            `Add the ingredients for ${recipeName} to my shopping list`,
            `Find me something similar to ${recipeName}`,
        ];
    }
    if (matchPath("/shopping-list", pathname)) return ["What can I cook with what’s on my list?", "Tidy up my shopping list"];
    if (matchPath("/search", pathname)) return ["What can I cook with eggs, tomatoes and onions?", ...SUGGESTIONS.slice(1, 3)];
    return SUGGESTIONS;
}

/** The empty state's heading on a recipe page; undefined elsewhere (the default greeting). */
export function widgetHeading(pathname: string, recipeName?: string): string | undefined {
    return matchPath("/recipe/:id", pathname) && recipeName ? `Ask about ${recipeName}` : undefined;
}
