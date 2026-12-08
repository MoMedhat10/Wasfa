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
