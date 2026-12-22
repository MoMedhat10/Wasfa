/**
 * An in-app path to go to after sign-in (`?next=`), or null.
 * Only paths on this site pass: "//host", "/\host" and absolute URLs would be open redirects.
 */
export function safeNext(next: string | null | undefined): string | null {
    if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
    return next;
}
