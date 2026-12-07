/** Warm placeholder tints shown behind recipe photos while they load. */
export const TINTS = ["#f1e3c8", "#e8cfc0", "#dfe3d2", "#f0d9a8", "#e6d8cc", "#d9c4b0"];

export const tintFor = (i: number) => TINTS[((i % TINTS.length) + TINTS.length) % TINTS.length];

/** Diagonal hatch laid over placeholder tints. */
export const HATCH = "repeating-linear-gradient(135deg,rgba(50,42,37,.05) 0 2px,transparent 2px 12px)";

export interface CtaTarget {
    label: string;
    to: string;
}
