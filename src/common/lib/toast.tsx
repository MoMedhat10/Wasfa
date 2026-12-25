import { ReactNode } from "react";
import { addToast as addHeroToast } from "@heroui/react";
import { Check, Info, LucideIcon, TriangleAlert, X } from "lucide-react";

type HeroToast = Parameters<typeof addHeroToast>[0];
type Tone = "default" | "success" | "warning" | "danger";

const TONES: Record<Tone, { icon: LucideIcon; tile: string }> = {
    default: { icon: Info, tile: "bg-surface-muted text-ink" },
    success: { icon: Check, tile: "bg-success/18 text-success" },
    warning: { icon: TriangleAlert, tile: "bg-mustard text-ink" },
    danger: { icon: X, tile: "bg-danger/12 text-danger" },
};

// Radius and shadow are spelled out: tailwind-merge doesn't know our custom names, so HeroUI's own would stay alongside them.
const CARD = "rounded-[16px] border border-line bg-paper text-ink shadow-[0_14px_40px_rgba(50,42,37,.16)]";
const TILE = "size-9 flex-none rounded-full p-[9px]";
const TITLE = "text-sm font-medium text-ink";

/** HeroUI's `addToast` in Wasfa's paper-card style. Use this one everywhere; `color` picks the icon. */
export function addToast({ color, classNames, ...toast }: HeroToast) {
    const tone = TONES[color as Tone] ?? TONES.default;
    return addHeroToast({
        color,
        icon: <tone.icon strokeWidth={2.25} aria-hidden />,
        closeIcon: <X size={16} aria-hidden />,
        ...toast,
        classNames: {
            base: `${CARD} gap-x-2 p-3.5`,
            content: "gap-x-3",
            icon: `${TILE} fill-none ${tone.tile}`,
            title: `${TITLE} me-0 whitespace-normal break-words`,
            description: "me-0 text-[13px] leading-snug text-ink-muted",
            // In the card's row (HeroUI floats it over the corner, on hover only), after any endContent.
            closeButton:
                "static order-last size-7 min-w-7 rounded-full border-0 text-ink-subtle opacity-100 hover:bg-surface-muted hover:text-ink",
            ...classNames,
        },
    });
}

/** The button or link at the end of a `ToastCard`. */
export const TOAST_ACTION =
    "flex-none cursor-pointer whitespace-nowrap rounded-pill border-0 bg-ink px-4 py-2 font-body text-sm font-medium text-canvas no-underline outline-none transition-colors hover:bg-primary focus-visible:shadow-focus";

interface ToastCardProps {
    /** What to say; null shows nothing, but keeps the live region so the next message is announced. */
    text: ReactNode | null;
    icon?: LucideIcon;
    action?: ReactNode;
}

/** The same card for toasts that a page times itself (Undo, Plans). It sits where `ToastProvider` puts the others. */
export function ToastCard({ text, icon: Icon = Info, action }: ToastCardProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 bottom-[88px] z-[70] flex justify-center px-4 print:hidden"
        >
            {text !== null && (
                <div className={`pointer-events-auto flex w-full items-center gap-3 p-3.5 sm:w-[356px] ${CARD}`}>
                    <Icon strokeWidth={2.25} aria-hidden className={`${TILE} ${TONES.default.tile}`} />
                    <span className={`min-w-0 flex-1 break-words ${TITLE}`}>{text}</span>
                    {action}
                </div>
            )}
        </div>
    );
}
