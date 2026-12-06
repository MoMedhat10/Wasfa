import { useCallback } from "react";
import { useCooldown } from "./useCooldown";
import { RESEND_COOLDOWN_MS } from "../utils/sendLog";

interface Options {
    /** When the stored lock for `key` ends (ms epoch), or 0 if it isn't locked. */
    lockUntil: (key: string) => number;
    /** Remember that an email was just sent for `key`. */
    record: (key: string) => void;
    /** Resume a lock for this key on first render (e.g. after a refresh). */
    initialKey?: string | null;
}

/**
 * Shared "send an email, then lock the button for 30 s" flow. The lock lives in
 * localStorage (utils/sendLog) so it holds across refreshes and other tabs.
 */
export function useSendWithCooldown({ lockUntil, record, initialKey }: Options) {
    const cooldown = useCooldown(RESEND_COOLDOWN_MS / 1000, () => (initialKey ? lockUntil(initialKey) : 0));
    const { start, startUntil } = cooldown;

    /**
     * Runs `request` unless `key` was sent to in the last 30 s (this tab, a refresh
     * or another tab) — then it only resumes the countdown.
     * Resolves true when an email was actually requested; rejects with the request's error.
     */
    const send = useCallback(
        async (key: string, request: () => Promise<unknown>) => {
            const lockedUntil = lockUntil(key);
            if (lockedUntil) {
                startUntil(lockedUntil);
                return false;
            }
            await request();
            record(key);
            start();
            return true;
        },
        [lockUntil, record, start, startUntil],
    );

    return { cooldown, send };
}
