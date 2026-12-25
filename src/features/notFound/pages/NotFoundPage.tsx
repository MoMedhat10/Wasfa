import { useId, useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { useNavItems } from "@/common/components/Header/NavigationItems";
import Notepad, { NOTEPAD_LINE, NOTEPAD_LINK, NotepadLinkContent } from "@/common/components/Notepad";
import useNotFoundMotion from "../hooks/useNotFoundMotion";

/** Friendlier labels for the header's nav entries, as places to go instead. */
const ROW_LABEL: Record<string, string> = {
    Recipes: "Search by ingredient",
    Favorites: "Your favorites",
};

/** The address as typed, readable: `%20` back to a space, but never throws on a bad escape. */
function readable(path: string) {
    try {
        return decodeURI(path);
    } catch {
        return path;
    }
}

/** The catch-all 404: the search page's notepad, with the missing address crossed off and the real pages listed under it. */
export default function NotFoundPage() {
    const id = useId();
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const navigate = useNavigate();
    const { pathname, search } = useLocation();
    // Same entries and rules as the header: Plans hides for admins, Favorites needs a paid plan.
    const { main } = useNavItems();
    const rows = main.filter((entry) => !entry.path.includes("#"));

    useNotFoundMotion(rootRef, reduced);

    useDocumentMeta({ title: "404 · Page not found" });

    const missing = readable(pathname + search);
    // react-router keeps the history index in history.state; a fresh tab or outside link has nothing behind it.
    const canGoBack = (window.history.state?.idx ?? 0) > 0;

    return (
        <main
            ref={rootRef}
            aria-labelledby={`${id}-title`}
            className="flex min-h-[72vh] items-center justify-center px-[clamp(16px,4vw,56px)] py-[clamp(40px,6vw,88px)] text-ink"
        >
            <Notepad
                title="Page not found."
                titleId={`${id}-title`}
                tag="404"
                footer={
                    <>
                        <span className="text-[13px] text-ink-muted">That page isn’t on Wasfa.</span>
                        {canGoBack && (
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="cursor-pointer whitespace-nowrap rounded-control border-none bg-transparent px-0 py-1.5 font-body text-[13px] text-primary underline outline-none focus-visible:shadow-focus"
                            >
                                ← Go back
                            </button>
                        )}
                    </>
                }
            >
                <ol className="m-0 flex list-none flex-col p-0">
                    <li data-row="" className="flex min-h-12 items-center gap-3.5 border-b border-[#e4d9ca] py-2 pl-[18px] pr-4">
                        <span className="sr-only">Not found: {missing}</span>
                        <span aria-hidden="true" className="w-7 flex-none self-start pt-px text-right font-display text-lg text-[#c9b9a6]">1.</span>
                        <span aria-hidden="true" className="min-w-0 flex-1">
                            {/* The pen line is a background, not a span: with the default box-decoration-break (slice)
                                it runs across every wrapped line, and grows line after line when animated. */}
                            <span
                                data-strike=""
                                className="bg-[linear-gradient(var(--color-primary),var(--color-primary))] bg-[length:100%_2px] bg-[position:0_58%] bg-no-repeat [overflow-wrap:anywhere] text-lg text-ink-muted"
                            >
                                {missing}
                            </span>
                        </span>
                        <span aria-hidden="true" className="flex-none self-start whitespace-nowrap pt-1 text-[11px] font-medium uppercase tracking-[.14em] text-danger">
                            not found
                        </span>
                    </li>
                </ol>

                <nav aria-label="Pages to try">
                    <ol start={2} className="m-0 flex list-none flex-col p-0">
                        {rows.map((entry, i) => (
                            <li key={entry.path} data-row="" className={NOTEPAD_LINE}>
                                <Link to={entry.path} className={NOTEPAD_LINK}>
                                    <NotepadLinkContent number={i + 2}>{ROW_LABEL[entry.name] ?? entry.name}</NotepadLinkContent>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </nav>
            </Notepad>
        </main>
    );
}
