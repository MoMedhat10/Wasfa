// Whether the assistant's sidebar is collapsed (FD-054). A display preference for this browser, not per user.

const KEY = "wasfa:assistant-sidebar";

/** True only when "collapsed" is stored; missing, unknown values and storage errors mean open. */
export function readSidebarCollapsed(storage?: Storage): boolean {
    try {
        return (storage ?? localStorage).getItem(KEY) === "collapsed";
    } catch {
        return false;
    }
}

/** Errors (private mode, quota) are ignored: the sidebar simply opens next time. */
export function writeSidebarCollapsed(collapsed: boolean, storage?: Storage): void {
    try {
        (storage ?? localStorage).setItem(KEY, collapsed ? "collapsed" : "open");
    } catch {
        // Nothing to do.
    }
}
