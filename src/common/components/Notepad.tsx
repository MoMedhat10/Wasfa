import { ReactNode } from "react";

/** A ruled line: goes on each <li> of the list. */
export const NOTEPAD_LINE = "border-b border-[#e4d9ca]";

/** A line that is one big link or button. */
export const NOTEPAD_LINK =
    "group flex h-12 items-center gap-3.5 pl-[18px] pr-4 text-ink no-underline outline-none transition-colors hover:text-primary focus-visible:bg-[#f8eedc]";

/** What's inside a `NOTEPAD_LINK`: its number, its text and an arrow. */
export function NotepadLinkContent({ number, children, end = "→" }: { number: number; children: ReactNode; end?: ReactNode }) {
    return (
        <>
            <span aria-hidden="true" className="w-7 flex-none text-right font-display text-lg text-primary">{number}.</span>
            <span className="min-w-0 flex-1 truncate text-lg">{children}</span>
            <span aria-hidden="true" className="flex-none text-lg transition-transform duration-200 group-hover:translate-x-1">{end}</span>
        </>
    );
}

interface NotepadProps {
    title: string;
    titleId?: string;
    /** The small label in the corner. */
    tag: string;
    footer: ReactNode;
    children: ReactNode;
}

/** The tilted recipe notepad of the 404 and error pages. Plain markup only: the error page must work when other things are broken. */
export default function Notepad({ title, titleId, tag, footer, children }: NotepadProps) {
    return (
        <div
            data-notepad=""
            className="relative flex w-full max-w-[480px] flex-col rounded-[4px] border-[1.5px] border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]"
            style={{ transform: "rotate(-0.8deg)" }}
        >
            {/* The red margin line of a notepad. */}
            <span aria-hidden="true" className="absolute bottom-0 left-[54px] top-0 w-[1.5px] bg-[#e8b4a4]" />

            <div className="flex items-baseline justify-between gap-3 border-b-[1.5px] border-ink pb-3 pl-[66px] pr-5 pt-[22px]">
                <h1 id={titleId} className="m-0 font-display text-[clamp(28px,3.4vw,34px)] font-normal leading-none">
                    {title}
                </h1>
                <span className="whitespace-nowrap text-eyebrow font-medium uppercase tracking-[.14em] text-ink-muted">{tag}</span>
            </div>

            {children}

            <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 pb-4 pl-[66px] pr-[18px] pt-3">{footer}</div>
        </div>
    );
}
