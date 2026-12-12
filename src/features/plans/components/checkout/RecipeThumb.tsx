import { ReactNode } from "react";

interface RecipeThumbProps {
    name: string;
    image?: string;
    /** A pill laid over the photo, e.g. "Members". */
    badge?: ReactNode;
    tilt?: number;
}

/** A recipe as a small tilted index card: photo (or hatched placeholder) over its name. */
export default function RecipeThumb({ name, image, badge, tilt = 2.5 }: RecipeThumbProps) {
    // The motion hook clears `transform` on [data-in], so the tilt lives on the inner card.
    return (
        <div data-in="" aria-hidden className="mx-auto w-[min(200px,100%)] shrink-0">
            <div
                className="relative rounded-[4px] border-[1.5px] border-ink bg-paper shadow-[4px_4px_0_var(--color-ink)]"
                style={{ transform: `rotate(${tilt}deg)` }}
            >
                {image ? (
                    <img src={image} alt="" className="block aspect-[4/3] w-full rounded-t-[3px] border-b-[1.5px] border-ink object-cover" />
                ) : (
                    <span className="block aspect-[4/3] border-b-[1.5px] border-ink" style={{ background: "repeating-linear-gradient(45deg,#e4dfd4 0 6px,#efebe3 6px 12px)" }} />
                )}
                {badge && (
                    <span className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-pill bg-ink px-3 py-1 text-label text-canvas">{badge}</span>
                )}
                <span className="block truncate px-3 py-2 font-display text-lg">{name}</span>
            </div>
        </div>
    );
}
