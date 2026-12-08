import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { scrollToTop } from "@/common/lib/smoothScroll";

gsap.registerPlugin(ScrollTrigger);

interface FooterLink {
    label: string;
    to: string;
}

const SOCIALS: FooterLink[] = [
    { label: "Instagram", to: "#" },
    { label: "TikTok", to: "#" },
    { label: "YouTube", to: "#" },
    { label: "Facebook", to: "#" },
];

const COLUMNS: { title: string; links: FooterLink[] }[] = [
    {
        title: "Product",
        links: [
            { label: "Recipes", to: "/" },
            { label: "Search", to: "/search" },
            { label: "Plans", to: "/plans" },
            { label: "Favourites", to: "/favorites" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "About", to: "#" },
            { label: "Contact", to: "#" },
            { label: "Careers", to: "#" },
        ],
    },
    {
        title: "Legal",
        links: [
            { label: "Privacy", to: "#" },
            { label: "Terms", to: "#" },
            { label: "Cookies", to: "#" },
        ],
    },
];

function FooterAnchor({ link, className, children }: { link: FooterLink; className: string; children: React.ReactNode }) {
    return link.to === "#" || /^https?:/.test(link.to)
        ? <a href={link.to} className={className}>{children}</a>
        : <Link to={link.to} className={className}>{children}</Link>;
}

interface FooterProps {
    wordmark?: boolean;
}

export default function Footer({ wordmark = false }: FooterProps) {
    const reduced = useReducedMotion();
    const wordmarkRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const el = wordmarkRef.current;
        if (!el || reduced) return;
        const ctx = gsap.context(() => {
            gsap.from(el.children, {
                yPercent: 70, opacity: 0, duration: 1, stagger: 0.07, ease: "power4.out", clearProps: "transform,opacity",
                scrollTrigger: { trigger: el, start: "top 95%", once: true },
            });
        }, el);
        return () => ctx.revert();
    }, [reduced, wordmark]);

    return (
        <footer
            className={`print:hidden flex flex-col gap-[clamp(48px,6vw,88px)] overflow-hidden px-[clamp(20px,4vw,56px)] pt-[clamp(64px,8vw,112px)] text-ink ${wordmark ? "" : "border-t border-line pb-[clamp(28px,3vw,40px)]"}`}
        >
            <div className="grid grid-cols-2 items-start gap-x-8 gap-y-10 md:grid-cols-5">
                <div className="col-span-2 flex min-w-0 max-w-[420px] flex-col gap-4">
                    <span className="font-display text-[clamp(28px,2.8vw,40px)] leading-[1.05]">Cook with what you already have.</span>
                    <div className="flex flex-wrap gap-2">
                        {SOCIALS.map((s) => (
                            <FooterAnchor
                                key={s.label}
                                link={s}
                                className="whitespace-nowrap rounded-pill border-[1.5px] border-line-strong px-3.5 py-[7px] text-sm text-ink transition-colors hover:border-primary hover:text-primary"
                            >
                                {s.label} ↗
                            </FooterAnchor>
                        ))}
                    </div>
                </div>

                {COLUMNS.map((col) => (
                    <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3">
                        <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">{col.title}</span>
                        {col.links.map((l) => (
                            <FooterAnchor key={l.label} link={l} className="text-base text-ink transition-colors hover:text-primary">
                                {l.label}
                            </FooterAnchor>
                        ))}
                    </nav>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-ink-muted">
                <span>© {new Date().getFullYear()} Wasfa · Made for real kitchens</span>
                <button
                    type="button"
                    data-magnet=""
                    onClick={scrollToTop}
                    className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-4 py-[9px] text-sm text-ink transition-colors hover:bg-ink hover:text-canvas"
                >
                    Back to top <span aria-hidden>↑</span>
                </button>
            </div>

            {wordmark && (
                <div
                    ref={wordmarkRef}
                    aria-hidden
                    className="flex select-none justify-between pb-[.01em] pl-[.027em] pr-[.046em] font-display text-[clamp(96px,31vw,520px)] leading-[.78] tracking-[-.03em] text-primary"
                >
                    {"Wasfa".split("").map((ch, i) => <span key={i} className="inline-block">{ch}</span>)}
                </div>
            )}
        </footer>
    );
}
