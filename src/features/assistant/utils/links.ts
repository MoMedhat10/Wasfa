/** Where a link in a reply may go (FD-020). */
export type LinkTarget = { kind: "internal"; to: string } | { kind: "external"; href: string } | { kind: "text" };

const EXTERNAL_PROTOCOLS = ["http:", "https:", "mailto:"];

/**
 * App paths ("/recipe/1", or a full URL on this site) open with the router; http(s) and mailto
 * links open in a new tab; anything else ("//host", "/\host", javascript:, data:, junk) isn't a link.
 */
export function linkTarget(href: string | undefined, origin = window.location.origin): LinkTarget {
    if (!href) return { kind: "text" };
    if (href.startsWith("/")) {
        return href.startsWith("//") || href.startsWith("/\\") ? { kind: "text" } : { kind: "internal", to: href };
    }

    let url: URL;
    try {
        url = new URL(href);
    } catch {
        return { kind: "text" };
    }
    if (url.origin === origin && (url.protocol === "http:" || url.protocol === "https:")) {
        return { kind: "internal", to: url.pathname + url.search + url.hash };
    }
    if (EXTERNAL_PROTOCOLS.includes(url.protocol)) return { kind: "external", href: url.href };
    return { kind: "text" };
}
