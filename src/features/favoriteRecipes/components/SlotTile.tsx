import { Link } from "react-router-dom";

/** The dashed space left in the box, inviting the user to find more recipes. */
export default function SlotTile({ free }: { free: number }) {
    return (
        <Link
            to="/search"
            data-box=""
            className="group flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-[4px] border-[1.5px] border-dashed border-[#c9b9a6] p-5 text-center text-ink-muted no-underline outline-none transition-colors hover:border-primary hover:text-primary focus-visible:shadow-focus"
        >
            <span aria-hidden className="font-display text-[40px] leading-none">+</span>
            <span className="font-display text-[22px] text-ink">{free === 1 ? "1 empty slot" : `${free} empty slots`}</span>
            <span className="text-sm underline">Find recipes to save</span>
        </Link>
    );
}
