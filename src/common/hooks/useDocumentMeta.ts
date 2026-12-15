import { useEffect } from "react";

/** The site's own card: index.html carries the same values for the first paint. */
const SITE = {
    title: "Wasfa",
    description: "Tell Wasfa what's in your kitchen and get recipes you can cook tonight.",
    image: "/og-default.png",
};

export interface DocumentMeta {
    /** Page title, shown as "{title} | Wasfa"; omit for the site's own title (the home page). */
    title?: string;
    description?: string;
    /** Absolute or site-relative image for link previews. */
    image?: string;
    /** Canonical path ("/recipe/42"), without query or hash; omit for pages that shouldn't claim one. */
    path?: string;
    /** Structured data (schema.org) for search engines. */
    jsonLd?: object;
}

const absolute = (url: string) => new URL(url, window.location.origin).href;

function setMeta(attr: "name" | "property", key: string, content: string | null) {
    let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (content === null) {
        tag?.remove();
        return;
    }
    if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
    }
    tag.content = content;
}

function setCanonical(href: string | null) {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (href === null) {
        link?.remove();
        return;
    }
    if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
    }
    link.href = href;
}

function setJsonLd(data: string | null) {
    let script = document.head.querySelector<HTMLScriptElement>("script[data-page-jsonld]");
    if (data === null) {
        script?.remove();
        return;
    }
    if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.dataset.pageJsonld = "";
        document.head.appendChild(script);
    }
    script.textContent = data;
}

/**
 * Sets the page's title, description, link-preview tags, canonical link and structured data,
 * and puts the site's defaults back when the page goes away.
 */
export default function useDocumentMeta({ title, description, image, path, jsonLd }: DocumentMeta) {
    const ld = jsonLd ? JSON.stringify(jsonLd) : null;

    useEffect(() => {
        const fullTitle = title ? `${title} | Wasfa` : SITE.title;
        const text = description || SITE.description;
        const url = path ? absolute(path) : null;

        document.title = fullTitle;
        setMeta("name", "description", text);
        setMeta("property", "og:title", title ?? SITE.title);
        setMeta("property", "og:description", text);
        setMeta("property", "og:image", absolute(image || SITE.image));
        setMeta("property", "og:url", url);
        setCanonical(url);
        setJsonLd(ld);

        return () => {
            document.title = "Wasfa";
            setMeta("name", "description", SITE.description);
            setMeta("property", "og:title", SITE.title);
            setMeta("property", "og:description", SITE.description);
            setMeta("property", "og:image", absolute(SITE.image));
            setMeta("property", "og:url", null);
            setCanonical(null);
            setJsonLd(null);
        };
    }, [title, description, image, path, ld]);
}
