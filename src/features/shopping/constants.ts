/**
 * The fridge board's layout: a grid, not CSS columns. Columns clip anything poking above a
 * column's top (the notes' pins, their hover lift) and reshuffle notes as their heights change.
 * The row gap leaves room for the pin of the note below.
 */
export const BOARD_GRID =
    "grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] items-start gap-x-[clamp(22px,2.6vw,32px)] gap-y-[clamp(30px,3.4vw,42px)]";
