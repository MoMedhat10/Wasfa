/**
 * Remembers recent "send email" actions in localStorage so the resend lock and
 * the "Check your inbox" screen survive a refresh or a second tab.
 *
 * This is a browser-side courtesy guard only — the backend does not yet enforce
 * a per-account cooldown, so clearing site data or calling the API directly
 * still bypasses it.
 */

export const RESEND_COOLDOWN_MS = 30_000;
/** Entries older than this are pruned (and can no longer restore the "sent" screen). */
const REMEMBER_MS = 10 * 60_000;

const RESET_KEY = "wasfa:reset-link-sends";
const verifyKey = (userId: string) => `wasfa:verify-resend:${userId}`;

export interface SendEntry {
    /** As the user typed it, for display. */
    email: string;
    sentAt: number;
}

const normalize = (email: string) => email.trim().toLowerCase();

// ── Storage helpers: never throw (private mode, quota, disabled storage). ──
function readJson<T>(key: string): T | null {
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch {
        return null;
    }
}

function writeJson(key: string, value: unknown) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* storage unavailable — fall back to in-memory behaviour */
    }
}

function remove(key: string) {
    try {
        window.localStorage.removeItem(key);
    } catch {
        /* ignore */
    }
}

// ── Reset-password link sends (keyed by email) ──

function readResetSends(): SendEntry[] {
    const raw = readJson<SendEntry[]>(RESET_KEY);
    const cutoff = Date.now() - REMEMBER_MS;
    const fresh = Array.isArray(raw)
        ? raw.filter((e) => e && typeof e.email === "string" && typeof e.sentAt === "number" && e.sentAt > cutoff)
        : [];
    if (fresh.length === 0) remove(RESET_KEY);
    else if (!Array.isArray(raw) || fresh.length !== raw.length) writeJson(RESET_KEY, fresh);
    return fresh;
}

export function recordResetSend(email: string) {
    const key = normalize(email);
    const others = readResetSends().filter((e) => normalize(e.email) !== key);
    writeJson(RESET_KEY, [...others, { email: email.trim(), sentAt: Date.now() }]);
}

/** When the resend lock for `email` ends (ms epoch), or 0 if it isn't locked. */
export function resetLockUntil(email: string): number {
    const key = normalize(email);
    const entry = readResetSends().find((e) => normalize(e.email) === key);
    const until = entry ? entry.sentAt + RESEND_COOLDOWN_MS : 0;
    return until > Date.now() ? until : 0;
}

/** Most recent reset-link send still remembered — used to restore the "sent" screen. */
export function latestResetSend(): SendEntry | null {
    const sends = readResetSends();
    return sends.length ? sends.reduce((a, b) => (b.sentAt > a.sentAt ? b : a)) : null;
}

// ── Verification-email resends (keyed by user id) ──

export function recordVerifyResend(userId: string) {
    writeJson(verifyKey(userId), { sentAt: Date.now() });
}

/** When the verification-resend lock for `userId` ends (ms epoch), or 0. */
export function verifyLockUntil(userId: string): number {
    const entry = readJson<{ sentAt?: number }>(verifyKey(userId));
    const until = typeof entry?.sentAt === "number" ? entry.sentAt + RESEND_COOLDOWN_MS : 0;
    if (until <= Date.now()) {
        if (entry) remove(verifyKey(userId));
        return 0;
    }
    return until;
}
