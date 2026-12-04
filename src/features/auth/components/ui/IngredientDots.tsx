const toneColors = {
    /** On terracotta or ink buttons. */
    light: ["bg-mustard", "bg-sage", "bg-cream"],
    /** On outline buttons over the cream canvas. */
    dark: ["bg-mustard", "bg-sage", "bg-ink"],
} as const;

const delays = ["0ms", "120ms", "240ms"];

/** Three logo-coloured dots hopping in turn — the Wasfa loading indicator. */
export default function IngredientDots({ tone = "light" }: { tone?: keyof typeof toneColors }) {
    return (
        <span aria-hidden="true" className="inline-flex animate-dots-in items-center gap-1">
            {toneColors[tone].map((color, i) => (
                <span
                    key={color}
                    className={`h-1.5 w-1.5 animate-ingredient-hop rounded-full ${color}`}
                    style={{ animationDelay: delays[i] }}
                />
            ))}
        </span>
    );
}
