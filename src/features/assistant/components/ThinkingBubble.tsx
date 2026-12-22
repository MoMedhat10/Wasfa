import IngredientDots from "@/features/auth/components/ui/IngredientDots";

/** Shown while the assistant works on a reply. The dots hold still with reduced motion. */
export default function ThinkingBubble() {
    return (
        <div className="flex justify-start">
            <div className="rounded-card rounded-bl-[6px] border border-line bg-paper px-4 py-3.5 motion-reduce:[&_*]:animate-none">
                <IngredientDots tone="dark" />
                <span className="sr-only">Wasfa is thinking…</span>
            </div>
        </div>
    );
}
