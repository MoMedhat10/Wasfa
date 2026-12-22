// Class strings shared by the assistant's components, matching the app's outlined pill buttons.

/** An outlined pill button (same look as the Shopping List's actions). */
export const PILL =
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-3.5 py-1.5 font-body text-sm text-ink no-underline outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink";

/** A filled pill for the main action. */
export const PILL_SOLID =
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-pill bg-ink px-4 py-2 font-body text-sm text-canvas no-underline outline-none transition-colors hover:bg-primary focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40";

/** A suggestion chip: wraps, unlike a pill. */
export const CHIP =
    "cursor-pointer rounded-pill border border-line bg-surface px-3.5 py-2 text-left text-sm text-ink outline-none transition-colors hover:border-ink focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line";
