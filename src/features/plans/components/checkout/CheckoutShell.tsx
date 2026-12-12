import { ReactNode, RefObject } from "react";

interface CheckoutShellProps {
    rootRef: RefObject<HTMLElement>;
    /** Small caps line on the card's header strip. */
    eyebrow?: ReactNode;
    /** Right side of the header strip. */
    aside?: ReactNode;
    title: ReactNode;
    /** A stamp (or anything) pinned to the card's top-right corner. */
    stamp?: ReactNode;
    /** Cancel's ticket: dashed, torn-off bottom edge and no hard shadow. */
    torn?: boolean;
    /** Resting tilt, in degrees. */
    tilt?: number;
    /** The tilt the card falls in from. */
    dropTilt?: number;
    children: ReactNode;
}

/** One paper card centred on the table: the frame shared by /success, /cancel and /upgrade. */
export default function CheckoutShell({ rootRef, eyebrow, aside, title, stamp, torn = false, tilt = -1, dropTilt = -8, children }: CheckoutShellProps) {
    return (
        <main
            ref={rootRef}
            aria-labelledby="checkout-title"
            className="flex min-h-[78vh] items-center justify-center px-[clamp(16px,4vw,56px)] py-[clamp(40px,6vw,88px)] text-ink"
        >
            <article
                data-checkout-card=""
                data-drop={dropTilt}
                className={`relative w-full max-w-[600px] rounded-[4px] border-[1.5px] border-ink bg-paper ${torn ? "rounded-b-none border-b-2 [border-bottom-style:dashed] shadow-[0_12px_32px_rgba(50,42,37,.10)]" : ""}`}
                style={{ transform: `rotate(${tilt}deg)`, boxShadow: torn ? undefined : "6px 6px 0 var(--color-ink)" }}
            >
                {(eyebrow || aside) && (
                    <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-ink px-[clamp(20px,3vw,30px)] py-3 text-eyebrow font-medium uppercase tracking-[.14em]">
                        <span className="text-primary">{eyebrow}</span>
                        {aside && <span className="whitespace-nowrap text-ink-muted">{aside}</span>}
                    </div>
                )}
                <div
                    className="flex flex-col gap-[clamp(18px,2.4vw,24px)] px-[clamp(20px,3vw,30px)] pb-[clamp(24px,3vw,32px)] pt-[clamp(22px,3vw,30px)]"
                    style={{ backgroundImage: "repeating-linear-gradient(transparent 0 35px, #ece2d4 35px 36px)" }}
                >
                    <h1
                        id="checkout-title"
                        data-in=""
                        className={`m-0 font-display text-[clamp(34px,4.6vw,50px)] font-normal leading-[1] tracking-[-.02em] [text-wrap:balance] ${stamp ? "pr-[clamp(96px,12vw,124px)]" : ""}`}
                    >
                        {title}
                    </h1>
                    {children}
                </div>
                {stamp && <div className={`absolute right-[clamp(14px,2.4vw,24px)] ${eyebrow || aside ? "top-[62px]" : "top-5"}`}>{stamp}</div>}
            </article>
        </main>
    );
}
