import { useEffect, useState } from "react";

export default function useHeaderScroll(compactAfter = 40, hideAfter = 240) {
    const [state, setState] = useState({ compact: false, hidden: false });

    useEffect(() => {
        let lastY = window.scrollY;
        let ticking = false;

        const update = () => {
            ticking = false;
            const y = window.scrollY;
            const compact = y > compactAfter;
            const hidden = y > lastY && y > hideAfter;
            if (Math.abs(y - lastY) > 2) lastY = y;
            setState((s) => (s.compact === compact && s.hidden === hidden ? s : { compact, hidden }));
        };

        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [compactAfter, hideAfter]);

    return state;
}
