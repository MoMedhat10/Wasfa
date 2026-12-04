import { ReactNode } from "react";
import { Link } from "react-router-dom";

interface TextLinkProps {
    children: ReactNode;
    /** Navigates when given; otherwise renders a button that calls onClick. */
    to?: string;
    onClick?: () => void;
    /** accent = terracotta + underline, muted = quiet secondary action. */
    tone?: "accent" | "muted";
    underline?: boolean;
    className?: string;
}

/** Inline text action in the auth style. */
export default function TextLink({ children, to, onClick, tone = "accent", underline = tone === "accent", className = "" }: TextLinkProps) {
    const cls =
        "cursor-pointer border-none bg-transparent p-0 font-body text-sm rounded-sm focus-visible:shadow-focus focus-visible:outline-none " +
        (tone === "accent" ? "font-medium text-primary hover:text-primary-hover " : "text-ink-muted hover:text-ink ") +
        (underline ? "underline underline-offset-[3px] " : "no-underline ") +
        className;

    if (to) return <Link to={to} className={cls}>{children}</Link>;
    return <button type="button" onClick={onClick} className={cls}>{children}</button>;
}
