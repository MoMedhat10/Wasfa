import { ComponentType, lazy } from "react";

/** A page's code couldn't be downloaded, as opposed to the page crashing. */
export class PageLoadError extends Error {
    name = "PageLoadError";
}

const RELOADED = "wasfa:page-reload";

/** True the first time only, until a page loads again. False when we can't remember it: better an error than a reload loop. */
function firstTry() {
    try {
        if (sessionStorage.getItem(RELOADED)) return false;
        sessionStorage.setItem(RELOADED, "1");
        return true;
    } catch {
        return false;
    }
}

function forgetReload() {
    try {
        sessionStorage.removeItem(RELOADED);
    } catch {
        // No storage: nothing was remembered.
    }
}

/**
 * Runs a page's import. If it fails while online, the browser reloads once: after a deploy, a tab that was already open
 * asks for files that are gone, and only a new index.html knows the new names. A second failure is passed on (PageBoundary).
 */
export async function loadPage<T>(load: () => Promise<T>, reload = () => window.location.reload()): Promise<T> {
    try {
        const page = await load();
        forgetReload();
        return page;
    } catch (err) {
        if (!navigator.onLine || !firstTry()) {
            throw new PageLoadError(err instanceof Error ? err.message : "Page code failed to load");
        }
        reload();
        return new Promise<T>(() => {}); // Keep the loading state until the reload takes over.
    }
}

/** `React.lazy` for the pages in App.tsx. */
export const lazyPage = <P extends object>(load: () => Promise<{ default: ComponentType<P> }>) => lazy(() => loadPage(load));
