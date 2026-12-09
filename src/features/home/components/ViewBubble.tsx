import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/**
 * A terracotta disc ("View" by default) that follows the mouse and grows over recipe
 * cards (`[data-card]`). It shrinks away over buttons inside a card, which keep their cursor.
 */
export default function ViewBubble({ reduced, label = "View" }: { reduced: boolean; label?: string }) {
    const ref = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const bubble = ref.current;
        if (!bubble || reduced || !window.matchMedia("(pointer: fine)").matches) return;

        gsap.set(bubble, { xPercent: -50, yPercent: -50, scale: 0 });
        const toX = gsap.quickTo(bubble, "x", { duration: 0.35, ease: "power3" });
        const toY = gsap.quickTo(bubble, "y", { duration: 0.35, ease: "power3" });
        let over: HTMLElement | null = null;
        let shown = false;

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            toX(e.clientX);
            toY(e.clientY);
            const target = e.target as Element | null;
            const found = target?.closest?.<HTMLElement>("[data-card]") ?? null;
            const card = found && !target?.closest?.("button") ? found : null;
            if (card !== over) {
                if (over) over.style.cursor = "";
                if (card) card.style.cursor = "none";
                over = card;
            }
            if (!!card !== shown) {
                shown = !!card;
                gsap.to(bubble, { scale: card ? 1 : 0, duration: 0.3, ease: card ? "back.out(2)" : "power2.in" });
            }
        };

        window.addEventListener("pointermove", onMove);
        return () => {
            window.removeEventListener("pointermove", onMove);
            if (over) over.style.cursor = "";
            gsap.killTweensOf(bubble);
            gsap.set(bubble, { scale: 0 });
        };
    }, [reduced]);

    return (
        <div
            ref={ref}
            aria-hidden
            style={{ transform: "translate(-50%, -50%) scale(0)" }}
            className="pointer-events-none fixed left-0 top-0 z-50 flex h-[84px] w-[84px] items-center justify-center rounded-full bg-primary text-sm font-medium tracking-[.02em] text-white"
        >
            {label}
        </div>
    );
}
