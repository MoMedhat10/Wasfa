import { useCallback, useSyncExternalStore } from "react";

/** Live result of a CSS media query, e.g. useMediaQuery("(min-width: 1024px)"). */
export default function useMediaQuery(query: string, serverFallback = false): boolean {
    const subscribe = useCallback(
        (onChange: () => void) => {
            const mql = window.matchMedia(query);
            mql.addEventListener("change", onChange);
            return () => mql.removeEventListener("change", onChange);
        },
        [query],
    );
    const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

    return useSyncExternalStore(subscribe, getSnapshot, () => serverFallback);
}
