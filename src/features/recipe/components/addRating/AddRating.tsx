import { useState } from "react";

interface AddRatingProps {
    rating: number;
    setRating: (rating: number) => void;
    disabled?: boolean;
}

export default function AddRating({ rating, setRating, disabled = false }: AddRatingProps) {
    const [hover, setHover] = useState(0);
    const shown = (!disabled && hover) || rating;

    return (
        <div role="group" aria-label="Your rating" className="flex gap-0.5" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((value) => (
                <button
                    key={value}
                    type="button"
                    disabled={disabled}
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    aria-pressed={value === rating}
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHover(value)}
                    className={`border-0 bg-transparent px-px py-0 text-xl leading-none transition-colors ${value <= shown ? "text-amber" : "text-line"} ${disabled ? "cursor-default" : "cursor-pointer"}`}
                >
                    ★
                </button>
            ))}
        </div>
    );
}
