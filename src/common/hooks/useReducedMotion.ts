import useMediaQuery from "./useMediaQuery";

/** True when the user has asked the OS to minimise non-essential motion. */
export default function useReducedMotion(): boolean {
    return useMediaQuery("(prefers-reduced-motion: reduce)");
}
