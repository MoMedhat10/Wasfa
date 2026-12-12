import { CSSProperties } from "react";

interface StampProps {
    /** The big word, e.g. "YOURS" or "BASIC". */
    word: string;
    /** Small caps line under it. */
    sub?: string;
    /** What a screen reader hears. */
    label: string;
    /** Ink colour (a CSS colour or var). */
    color: string;
    /** Colour of the gap between the two borders: the surface the stamp sits on. */
    ring?: string;
    background?: string;
    /** Resting tilt in degrees; motion hooks land the stamp on this angle. */
    tilt?: number;
    className?: string;
}

/** A rubber stamp: double ink border, Gloock word, small caps line. Motion hooks find it by `data-stamp`. */
export default function Stamp({ word, sub, label, color, ring = "var(--color-paper)", background = "rgba(255,253,248,.7)", tilt = -9, className = "" }: StampProps) {
    return (
        <div
            data-stamp=""
            data-tilt={tilt}
            role="img"
            aria-label={label}
            className={`pointer-events-none flex flex-col items-center rounded-[6px] border-[3px] border-[var(--stamp)] px-3 pb-[3px] pt-[5px] text-[var(--stamp)] shadow-[inset_0_0_0_2px_var(--ring),inset_0_0_0_3.5px_var(--stamp)] ${className}`}
            style={{ "--stamp": color, "--ring": ring, background, transform: `rotate(${tilt}deg)` } as CSSProperties}
        >
            <span className="font-display text-[28px] leading-none tracking-[.06em]">{word}</span>
            {sub && <span className="text-[8px] font-semibold uppercase tracking-[.22em]">{sub}</span>}
        </div>
    );
}
