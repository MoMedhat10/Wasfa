import { useCallback, useEffect, useState } from "react";

/**
 * Countdown for "Resend" buttons, based on an absolute deadline so it can be
 * resumed after a refresh (see utils/sendLog) and stays accurate in background tabs.
 *
 * `start()` begins a fresh `seconds` countdown; `startUntil(ms)` resumes a saved deadline.
 * `initialUntil` may be a function so storage is only read on first render.
 */
export function useCooldown(seconds = 30, initialUntil: number | (() => number) = 0) {
    const [until, setUntil] = useState(initialUntil);
    const [now, setNow] = useState(() => Date.now());

    const left = Math.max(0, Math.ceil((until - now) / 1000));
    const active = left > 0;

    // Tick once a second, only while counting down.
    useEffect(() => {
        if (!active) return;
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, [active]);

    const startUntil = useCallback((deadline: number) => {
        setNow(Date.now());
        setUntil(deadline);
    }, []);

    const start = useCallback(() => {
        const deadline = Date.now() + seconds * 1000;
        startUntil(deadline);
        return deadline;
    }, [seconds, startUntil]);

    const label = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

    return { left, active, label, start, startUntil };
}
