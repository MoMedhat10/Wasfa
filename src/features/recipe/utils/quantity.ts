const FRACTIONS = "½¼¾⅓⅔⅛⅜⅝⅞";
const NUMBER = String.raw`(?:\d+(?:[.,]\d+)?(?:\s+\d+\/\d+|\/\d+)?[${FRACTIONS}]?|[${FRACTIONS}])`;
const UNITS = [
    "cups?", "tbsps?", "tablespoons?", "tsps?", "teaspoons?",
    "kg", "g", "grams?", "mg", "ml", "l", "litres?", "liters?",
    "oz", "ounces?", "lbs?", "pounds?",
    "cloves?", "pinch(?:es)?", "cans?", "slices?", "pieces?", "bunch(?:es)?",
    "handfuls?", "sticks?", "sprigs?", "stalks?", "heads?", "packets?",
].join("|");

const LEADING_QUANTITY = new RegExp(
    String.raw`^\s*(${NUMBER}(?:\s*(?:-|–|to)\s*${NUMBER})?(?:\s*(?:${UNITS})\b\.?)?)\s+(?:of\s+)?(.+)$`,
    "i",
);


export function splitQuantity(line: string): { quantity: string; name: string } {
    const m = LEADING_QUANTITY.exec(line);
    return m ? { quantity: m[1].trim(), name: m[2].trim() } : { quantity: "", name: line.trim() };
}


// ---------------------------------------------------------------------------
// Scaling: "2 cups" for 4 servings → "3 cups" for 6.

const GLYPHS: Record<string, number> = { "½": 1 / 2, "¼": 1 / 4, "¾": 3 / 4, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8 };

/** Fractional parts a measurement may round to: quarters only (¼, ½, ¾). */
const KITCHEN = [0, 1 / 4, 1 / 2, 3 / 4, 1];
/** Things counted whole ("3 eggs") round to halves; a quarter is allowed only below one. */
const COUNTED = [0, 1 / 2, 1];
const COUNTED_BELOW_ONE = [1 / 4, 1 / 2, 1];

const METRIC = new Set(["g", "kg", "mg", "ml", "l", "gram", "grams", "litre", "litres", "liter", "liters"]);

/** Units that take a plural "s" (or "es"); abbreviations like "tbsp" and "oz" never change. */
const PLURALS: Record<string, string> = {
    cup: "cups", tablespoon: "tablespoons", teaspoon: "teaspoons", ounce: "ounces", pound: "pounds",
    gram: "grams", litre: "litres", liter: "liters",
    clove: "cloves", pinch: "pinches", can: "cans", slice: "slices", piece: "pieces", bunch: "bunches",
    handful: "handfuls", stick: "sticks", sprig: "sprigs", stalk: "stalks", head: "heads", packet: "packets",
};
const SINGULARS = Object.fromEntries(Object.entries(PLURALS).map(([one, many]) => [many, one]));

const QUANTITY_PARTS = new RegExp(String.raw`^(${NUMBER})(?:(\s*(?:-|–|to)\s*)(${NUMBER}))?(.*)$`, "i");

/** "1 1/2" → 1.5, "1½" → 1.5, "1/3" → 0.333…, "2,5" → 2.5. */
function parseNumber(text: string): number {
    let s = text.trim();
    let glyph = 0;
    const last = s.slice(-1);
    if (last in GLYPHS) {
        glyph = GLYPHS[last];
        s = s.slice(0, -1).trim();
    }
    if (!s) return glyph;
    const mixed = /^(\d+)\s+(\d+)\/(\d+)$/.exec(s);
    if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]) + glyph;
    const fraction = /^(\d+)\/(\d+)$/.exec(s);
    if (fraction) return Number(fraction[1]) / Number(fraction[2]) + glyph;
    return Number(s.replace(",", ".")) + glyph;
}

/** Rounds to a whole number plus the nearest allowed fraction: 0.66 → "¾", 1.5 → "1½". */
function toFraction(value: number, counted: boolean): string {
    let whole = Math.floor(value);
    // Below one there is always something to measure: never round down to nothing.
    const steps = counted ? (whole ? COUNTED : COUNTED_BELOW_ONE) : whole ? KITCHEN : KITCHEN.slice(1);
    const rest = value - whole;
    let part = steps.reduce((best, s) => (Math.abs(s - rest) < Math.abs(best - rest) ? s : best));
    if (part === 1) { whole += 1; part = 0; }
    const glyph = Object.keys(GLYPHS).find(g => Math.abs(GLYPHS[g] - part) < 1e-9) ?? "";
    return `${whole || ""}${glyph}` || "0";
}

/** Grams and millilitres read as decimals: whole numbers from 10 up, two decimals at most below. */
function toDecimal(value: number, comma: boolean): string {
    const n = value >= 10 ? Math.round(value) : Number(value.toFixed(2));
    return comma ? String(n).replace(".", ",") : String(n);
}

/**
 * Scales the quantity part of an ingredient line (as `splitQuantity` returns it) by `factor`:
 *   scaleQuantity("1 cup", 2)       → "2 cups"
 *   scaleQuantity("2-3 cloves", 0.5) → "1-1½ cloves"
 *   scaleQuantity("250 g", 0.5)     → "125 g"
 * A factor of 1, or anything that isn't a quantity, comes back unchanged.
 */
export function scaleQuantity(quantity: string, factor: number): string {
    if (factor === 1 || !(factor > 0) || !quantity) return quantity;
    const m = QUANTITY_PARTS.exec(quantity.trim());
    if (!m) return quantity;
    const [, first, separator, second, rest] = m;

    const unitMatch = /^(\s*)([a-z]+)(\.?)(.*)$/i.exec(rest);
    const unit = unitMatch?.[2].toLowerCase() ?? "";
    const format = METRIC.has(unit)
        ? (v: number) => toDecimal(v, /\d,\d/.test(quantity))
        : (v: number) => toFraction(v, !unit);

    const low = parseNumber(first) * factor;
    const high = second !== undefined ? parseNumber(second) * factor : undefined;
    const numbers = high === undefined ? format(low) : `${format(low)}${separator}${format(high)}`;

    let unitText = rest;
    if (unitMatch) {
        const [, space, word, dot, tail] = unitMatch;
        const many = (high ?? low) > 1;
        const swapped = many ? PLURALS[unit] : SINGULARS[unit];
        if (swapped) {
            const cased = word[0] === word[0].toUpperCase() ? swapped[0].toUpperCase() + swapped.slice(1) : swapped;
            unitText = `${space}${cased}${dot}${tail}`;
        }
    }
    return `${numbers}${unitText}`;
}
