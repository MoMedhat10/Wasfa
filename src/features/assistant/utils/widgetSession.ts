// The widget's conversation for this tab, per user (FD-044). sessionStorage: it survives reloads and page changes,
// but a new tab starts fresh, and two accounts in one browser never share it.

const key = (userId: string) => `wasfa:assistant-widget:${userId}`;

/** What a conversation id can look like; anything else in storage is ignored. */
const VALID_ID = /^[\w-]{1,64}$/;

/** The stored conversation id, or null when there's none, it's malformed, or storage is unavailable. */
export function readWidgetSession(userId: string, storage: Storage = sessionStorage): string | null {
    try {
        const value = storage.getItem(key(userId));
        return value && VALID_ID.test(value) ? value : null;
    } catch {
        return null;
    }
}

/** Stores the id; `null` removes it. Storage errors (private mode, quota) are ignored: the widget then starts a new chat next time. */
export function writeWidgetSession(userId: string, id: string | null, storage: Storage = sessionStorage): void {
    try {
        if (id) storage.setItem(key(userId), id);
        else storage.removeItem(key(userId));
    } catch {
        // Nothing to do: the conversation is still saved on the server.
    }
}
