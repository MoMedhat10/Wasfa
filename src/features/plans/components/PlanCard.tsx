import { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { PLANS, PlanKey } from "@/features/profile/constants";
import { CARD_COPY } from "../data/plans";
import { cardSwing } from "../hooks/usePlansMotion";

export type ActionKind = "primary" | "outline" | "muted";

export interface CardAction {
    label: string;
    kind: ActionKind;
    note: string | null;
    /** A link (e.g. to /register) rather than a button. */
    to?: string;
    onClick?: () => void;
    disabled?: boolean;
    busy?: boolean;
}

interface PlanCardProps {
    plan: PlanKey;
    action: CardAction;
    /** Show the "YOURS" stamp. */
    current: boolean;
    reduced: boolean;
}

const INK = "#322a25";
const MUSTARD = "#dca24a";

const BTN = "block w-full cursor-pointer rounded-pill border-[1.5px] px-5 py-3.5 text-center font-body text-body font-medium no-underline transition-colors outline-none focus-visible:shadow-focus disabled:cursor-default";

const BTN_KIND: Record<"light" | "dark", Record<ActionKind, string>> = {
    light: {
        primary: "border-primary bg-primary text-white hover:border-primary-hover hover:bg-primary-hover",
        outline: "border-ink bg-transparent text-ink hover:bg-ink hover:text-canvas",
        muted: "border-dashed border-line-strong bg-transparent text-ink-subtle",
    },
    dark: {
        primary: "border-mustard bg-mustard text-ink hover:border-wheat hover:bg-wheat",
        outline: "border-canvas/60 bg-transparent text-canvas hover:bg-canvas hover:text-ink",
        muted: "border-dashed border-canvas/35 bg-transparent text-canvas/60",
    },
};

/** One plan as a tilted index card: ruled body, price, the action and, on the viewer's plan, a "YOURS" stamp. */
export default function PlanCard({ plan, action, current, reduced }: PlanCardProps) {
    const copy = CARD_COPY[plan];
    const dark = plan === "PRO";
    const shadow = dark ? MUSTARD : INK;
    const btn = `${BTN} ${BTN_KIND[dark ? "dark" : "light"][action.kind]} ${action.busy ? "cursor-wait opacity-80" : ""}`;

    return (
        <article
            data-plan-card=""
            onMouseEnter={(e) => cardSwing(e.currentTarget, true, copy.tilt, shadow, reduced)}
            onMouseLeave={(e) => cardSwing(e.currentTarget, false, copy.tilt, shadow, reduced)}
            aria-label={`${PLANS[plan].label} plan`}
            className={`relative flex flex-col rounded-[4px] border-[1.5px] border-ink ${dark ? "mb-[18px] bg-ink text-canvas" : "bg-paper text-ink"}`}
            style={{ transform: `rotate(${copy.tilt}deg)`, boxShadow: `6px 6px 0 ${shadow}` }}
        >
            <div className={`flex items-center justify-between gap-3 border-b-[1.5px] text-eyebrow font-medium uppercase tracking-[.14em] ${dark ? "border-canvas/[.18] py-2.5 pl-[22px] pr-3.5" : "border-ink px-[22px] py-3"}`}>
                <span className={dark ? "text-mustard" : "text-primary"}>{PLANS[plan].label}</span>
                {dark ? (
                    <span className="whitespace-nowrap rounded-pill bg-mustard px-[11px] py-1 text-eyebrow normal-case tracking-[.06em] text-ink">{copy.tagline}</span>
                ) : (
                    <span className="whitespace-nowrap text-ink-muted">{copy.tagline}</span>
                )}
            </div>

            <div
                className="flex flex-col gap-2.5 px-[22px] pb-5 pt-[22px]"
                style={{ backgroundImage: `repeating-linear-gradient(transparent 0 35px, ${dark ? "rgba(248,244,238,.08)" : "#ece2d4"} 35px 36px)` }}
            >
                <div className="flex items-baseline gap-2">
                    <span className="font-display text-[clamp(52px,5vw,64px)] leading-none">{copy.price}</span>
                    <span className={`text-sm ${dark ? "text-canvas/70" : "text-ink-muted"}`}>{copy.unit}</span>
                </div>
                <span className="text-lg font-medium">{copy.headline}</span>
                <span className={`min-h-[3em] text-body ${dark ? "text-canvas/80" : "text-ink-muted"}`}>{copy.blurb}</span>
            </div>

            <div className="flex flex-col gap-2.5 px-[22px] pb-[22px]">
                {action.to ? (
                    <Link to={action.to} data-magnet="" className={btn}>{action.label}</Link>
                ) : (
                    <button
                        type="button"
                        data-magnet={action.onClick && !action.disabled ? "" : undefined}
                        onClick={action.onClick}
                        disabled={action.disabled || !action.onClick}
                        aria-busy={action.busy || undefined}
                        className={btn}
                    >
                        {action.label}
                    </button>
                )}
                <span className={`min-h-[1.4em] text-center text-label ${dark ? "text-canvas/70" : "text-ink-muted"}`}>{action.note}</span>
            </div>

            {current && (
                <div
                    data-stamp=""
                    role="img"
                    aria-label="Your current plan"
                    className="pointer-events-none absolute right-[18px] top-[62px] flex flex-col items-center rounded-[6px] border-[3px] border-[var(--stamp)] px-3 pb-[3px] pt-[5px] text-[var(--stamp)] shadow-[inset_0_0_0_2px_var(--ring),inset_0_0_0_3.5px_var(--stamp)]"
                    style={{
                        "--stamp": dark ? "var(--color-mustard)" : plan === "BASIC" ? "var(--color-sage)" : "var(--color-ink)",
                        "--ring": dark ? "var(--color-ink)" : "var(--color-paper)",
                        background: dark ? "rgba(50,42,37,.7)" : "rgba(255,253,248,.7)",
                        transform: "rotate(-9deg)",
                    } as CSSProperties}
                >
                    <span className="font-display text-[28px] leading-none tracking-[.06em]">YOURS</span>
                    <span className="text-[8px] font-semibold uppercase tracking-[.22em]">current plan</span>
                </div>
            )}
        </article>
    );
}
