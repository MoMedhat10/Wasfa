import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/** A terracotta "View" disc that follows the mouse and grows over recipe cards (`[data-card]`). */
export default function ViewBubble({ reduced }: { reduced: boolean }) {
    const ref = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const bubble = ref.current;
        if (!bubble || reduced || !window.matchMedia("(pointer: fine)").matches) return;

        gsap.set(bubble, { xPercent: -50, yPercent: -50, scale: 0 });
        const toX = gsap.quickTo(bubble, "x", { duration: 0.35, ease: "power3" });
        const toY = gsap.quickTo(bubble, "y", { duration: 0.35, ease: "power3" });
        let over: HTMLElement | null = null;

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            toX(e.clientX);
            toY(e.clientY);
            const card = (e.target as Element | null)?.closest?.<HTMLElement>("[data-card]") ?? null;
            if (card === over) return;
            if (over) over.style.cursor = "";
            if (card) card.style.cursor = "none";
            if (!!card !== !!over) {
                gsap.to(bubble, { scale: card ? 1 : 0, duration: 0.3, ease: card ? "back.out(2)" : "power2.in" });
            }
            over = card;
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
            View
        </div>
    );
}
