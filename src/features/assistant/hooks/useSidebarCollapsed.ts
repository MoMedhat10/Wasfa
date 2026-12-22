import { useCallback, useRef, useState } from "react";
import { readSidebarCollapsed, writeSidebarCollapsed } from "../utils/sidebarPref";

/** The sidebar's collapsed state, remembered in localStorage (FD-054). */
export default function useSidebarCollapsed() {
    const [collapsed, setState] = useState(readSidebarCollapsed);
    const current = useRef(collapsed);
    current.current = collapsed;

    const setCollapsed = useCallback((next: boolean) => {
        writeSidebarCollapsed(next);
        setState(next);
    }, []);
    const toggle = useCallback(() => setCollapsed(!current.current), [setCollapsed]);

    return { collapsed, setCollapsed, toggle };
}
