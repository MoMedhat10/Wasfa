import { useEffect, useId, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { useNavItems } from "@/common/components/Header/NavigationItems";
import useNotFoundMotion from "../hooks/useNotFoundMotion";

/** Friendlier labels for the header's nav entries, as places to go instead. */
const ROW_LABEL: Record<string, string> = {
    Search: "Search by ingredient",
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

    useEffect(() => {
        const previous = document.title;
        document.title = "404 · Page not found | Wasfa";
        return () => { document.title = previous; };
    }, []);

    const missing = readable(pathname + search);
    // react-router keeps the history index in history.state; a fresh tab or outside link has nothing behind it.
    const canGoBack = (window.history.state?.idx ?? 0) > 0;

    return (
        <main
            ref={rootRef}
            aria-labelledby={`${id}-title`}
            className="flex min-h-[72vh] items-center justify-center px-[clamp(16px,4vw,56px)] py-[clamp(40px,6vw,88px)] text-ink"
        >
            <div
                data-notepad=""
                className="relative flex w-full max-w-[480px] flex-col rounded-[4px] border-[1.5px] border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]"
                style={{ transform: "rotate(-0.8deg)" }}
            >
                {/* The red margin line of a notepad. */}
                <span aria-hidden="true" className="absolute bottom-0 left-[54px] top-0 w-[1.5px] bg-[#e8b4a4]" />

                <div className="flex items-baseline justify-between gap-3 border-b-[1.5px] border-ink pb-3 pl-[66px] pr-5 pt-[22px]">
                    <h1 id={`${id}-title`} className="m-0 font-display text-[clamp(28px,3.4vw,34px)] font-normal leading-none">
                        Page not found.
                    </h1>
                    <span className="whitespace-nowrap text-eyebrow font-medium uppercase tracking-[.14em] text-ink-muted">404</span>
                </div>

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
                            <li key={entry.path} data-row="" className="border-b border-[#e4d9ca]">
                                <Link
                                    to={entry.path}
                                    className="group flex h-12 items-center gap-3.5 pl-[18px] pr-4 text-ink no-underline outline-none transition-colors hover:text-primary focus-visible:bg-[#f8eedc]"
                                >
                                    <span aria-hidden="true" className="w-7 flex-none text-right font-display text-lg text-primary">{i + 2}.</span>
                                    <span className="min-w-0 flex-1 truncate text-lg">{ROW_LABEL[entry.name] ?? entry.name}</span>
                                    <span aria-hidden="true" className="flex-none text-lg transition-transform duration-200 group-hover:translate-x-1">→</span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </nav>

                <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 pb-4 pl-[66px] pr-[18px] pt-3">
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
                </div>
            </div>
        </main>
    );
}
