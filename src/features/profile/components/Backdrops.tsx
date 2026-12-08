import { ReactNode } from "react";
import { CLOTH_FADE, GINGHAM, GRAIN, KRAFT } from "../constants";

/** Shared content width and side padding for every profile band. */
export const CONTAINER = "mx-auto w-full max-w-[1240px] px-[clamp(16px,4vw,56px)]";

/** Page background: canvas cream with a faint paper grain. */
export const pageBackground = { backgroundColor: "var(--color-canvas)", backgroundImage: GRAIN };

/** Full-width gingham "tablecloth" band; the pattern fades in at the top and out at the bottom. */
export function TableclothBand({ children, label }: { children: ReactNode; label?: string }) {
    return (
        <section aria-label={label} className="relative pb-[clamp(72px,8vw,120px)] pt-[clamp(20px,3vw,40px)]">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ backgroundImage: GINGHAM, maskImage: CLOTH_FADE, WebkitMaskImage: CLOTH_FADE }}
            />
            <div className={`relative ${CONTAINER}`}>{children}</div>
        </section>
    );
}

/** Full-width kraft / cork board strip, for pinned notes. */
export function KraftBoard({ children }: { children: ReactNode }) {
    return (
        <div
            className="mt-[clamp(56px,7vw,96px)] py-[clamp(56px,7vw,96px)] shadow-[inset_0_1px_0_rgba(50,42,37,.12),inset_0_-1px_0_rgba(50,42,37,.12)]"
            style={{ background: KRAFT }}
        >
            <div className={CONTAINER}>{children}</div>
        </div>
    );
}
