/** Pill buttons and links for the checkout pages, matching the plan cards. */
export const PILL =
    "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-pill border-[1.5px] px-5 py-3 text-center font-body text-body font-medium no-underline transition-colors outline-none focus-visible:shadow-focus";

export const PILL_KIND = {
    primary: "cursor-pointer border-primary bg-primary text-white hover:border-primary-hover hover:bg-primary-hover",
    dark: "cursor-pointer border-ink bg-ink text-canvas hover:border-ink-dark hover:bg-ink-dark",
    outline: "cursor-pointer border-ink bg-transparent text-ink hover:bg-ink hover:text-canvas",
} as const;

export type PillKind = keyof typeof PILL_KIND;

export const pill = (kind: PillKind, busy = false) => `${PILL} ${PILL_KIND[kind]} ${busy ? "cursor-wait opacity-80" : ""}`;

/** An underlined text action, for the least important way out. */
export const TEXT_LINK =
    "cursor-pointer rounded-control bg-transparent p-0 font-body text-label text-ink-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-ink outline-none focus-visible:shadow-focus";
