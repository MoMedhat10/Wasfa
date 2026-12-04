import { ReactNode } from "react";

type Tone = "primary" | "success" | "danger" | "subtle";

const toneClass: Record<Tone, string> = {
    primary: "text-primary",
    success: "text-success",
    danger: "text-danger",
    subtle: "text-ink-subtle",
};

interface AuthHeadingProps {
    eyebrow?: string;
    tone?: Tone;
    title: string;
    children?: ReactNode;
}

/** Eyebrow + serif title + supporting copy, as used at the top of every auth screen. */
export default function AuthHeading({ eyebrow, tone = "primary", title, children }: AuthHeadingProps) {
    return (
        <div data-in className="flex flex-col gap-2.5">
            {eyebrow && (
                <span className={`text-eyebrow font-semibold uppercase ${toneClass[tone]}`}>{eyebrow}</span>
            )}
            <h1 className="m-0 font-display text-display font-normal text-ink">{title}</h1>
            {children && <p className="m-0 text-body text-ink-muted">{children}</p>}
        </div>
    );
}
