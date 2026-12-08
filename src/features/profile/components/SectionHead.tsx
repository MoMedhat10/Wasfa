import { ReactNode } from "react";

interface SectionHeadProps {
    id: string;
    eyebrow: string;
    title: string;
    children?: ReactNode;
}

/** Eyebrow + big serif heading, with optional actions on the right. */
export default function SectionHead({ id, eyebrow, title, children }: SectionHeadProps) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">{eyebrow}</span>
                <h2 id={id} className="m-0 font-display text-[clamp(36px,4vw,56px)] font-normal leading-none tracking-[-.015em]">
                    {title}
                </h2>
            </div>
            {children}
        </div>
    );
}
