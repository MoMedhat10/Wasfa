import { describe, expect, it } from "vitest";
import { scaleQuantity, splitQuantity } from "./quantity";

/** Scales a whole ingredient line the way the recipe page does. */
const scaleLine = (line: string, factor: number) => {
    const { quantity, name } = splitQuantity(line);
    return quantity ? `${scaleQuantity(quantity, factor)} ${name}` : name;
};

describe("scaleQuantity", () => {
    it.each([
        // doubling
        ["1 cup", 2, "2 cups"],
        ["1 1/2 tbsp", 2, "3 tbsp"],
        ["½", 2, "1"],
        ["1½ cups", 2, "3 cups"],
        ["3/4 cup", 2, "1½ cups"],
        ["1 clove", 3, "3 cloves"],
        ["1 pinch", 2, "2 pinches"],
        // halving
        ["2-3 cloves", 0.5, "1-1½ cloves"],
        ["2 to 4 slices", 0.5, "1 to 2 slices"],
        ["250 g", 0.5, "125 g"],
        ["3", 0.5, "1½"],
        ["1", 0.5, "½"],
        ["1", 0.25, "¼"],
        ["2 cups", 0.5, "1 cup"],
        ["1 cup", 0.5, "½ cup"],
        // thirds
        ["1/3 cup", 1.5, "½ cup"],
        ["1/3 cup", 2, "¾ cup"],
        ["2/3 cup", 1.5, "1 cup"],
        // metric decimals
        ["0.5 kg", 0.5, "0.25 kg"],
        ["1,5 l", 2, "3 l"],
        ["1,5 kg", 1.5, "2,25 kg"],
        ["200g", 1.5, "300g"],
        ["15 ml", 1 / 3, "5 ml"],
        // abbreviations and punctuation stay as written
        ["2 tsp.", 2, "4 tsp."],
        ["8 oz", 0.5, "4 oz"],
        ["1 Cup", 2, "2 Cups"],
        // quarters only
        ["1 cup", 1 / 3, "¼ cup"],
        ["1 cup", 2 / 3, "¾ cup"],
        ["2 cups", 1 / 3, "¾ cup"],
        ["1 cup", 1.4, "1½ cups"],
        // never rounds a real amount down to nothing
        ["1/8 tsp", 0.25, "¼ tsp"],
    ])("%s × %s → %s", (quantity, factor, expected) => {
        expect(scaleQuantity(quantity, factor)).toBe(expected);
    });

    it("leaves the quantity untouched at the original servings", () => {
        expect(scaleQuantity("1 1/2 tbsp", 1)).toBe("1 1/2 tbsp");
    });

    it("ignores a factor that isn't a positive number", () => {
        expect(scaleQuantity("2 cups", 0)).toBe("2 cups");
        expect(scaleQuantity("2 cups", NaN)).toBe("2 cups");
    });

    it("only ever shows ¼, ½ or ¾ in a scaled amount", () => {
        const quantities = ["1/3 cup", "⅔ cup", "1/8 tsp", "1 1/2 tbsp", "2-3 cloves", "3", "5 sprigs", "⅞ cup"];
        const factors = [1 / 6, 0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1.25, 4 / 3, 1.5, 5 / 3, 2, 2.5, 3];
        for (const q of quantities) {
            for (const f of factors) {
                expect(scaleQuantity(q, f)).not.toMatch(/[⅓⅔⅛⅜⅝⅞]/);
            }
        }
    });

    it("ignores an empty quantity", () => {
        expect(scaleQuantity("", 2)).toBe("");
    });
});

describe("scaling whole ingredient lines", () => {
    it("scales the leading amount and nothing in the name", () => {
        expect(scaleLine("1 (14 oz) can tomatoes", 2)).toBe("2 (14 oz) can tomatoes");
        expect(scaleLine("2 cups basmati rice", 1.5)).toBe("3 cups basmati rice");
    });

    it("leaves lines without an amount alone", () => {
        expect(scaleLine("Salt to taste", 2)).toBe("Salt to taste");
    });
});
