import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import gsap from "gsap";
import MobileMenuButton from "./MobileMenuButton";
import AccountDropdown from "./AccountDropdown";
import NavigationItems, { HEADER_FOCUS, NavEntryLink, useNavItems } from "./NavigationItems";
import WasfaLogo from "../WasfaLogo";
import useHeaderScroll from "@/common/hooks/useHeaderScroll";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { lockScroll } from "@/common/lib/smoothScroll";

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const { compact, hidden } = useHeaderScroll();
    const reduced = useReducedMotion();
    const { pathname } = useLocation();
    const { main, account, cta, isLoggedIn, username, logout, loggingOut } = useNavItems();

    const logoRef = useRef<HTMLAnchorElement>(null);
    const indicatorRef = useRef<HTMLSpanElement>(null);

    useEffect(() => setIsOpen(false), [pathname]);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        lockScroll(true);
        return () => lockScroll(false);
    }, [isOpen]);

    useEffect(() => () => {
        gsap.killTweensOf(indicatorRef.current);
    }, []);

    const hopLogo = () => {
        if (reduced || !logoRef.current) return;
        gsap.fromTo(
            logoRef.current.querySelectorAll("[data-logo-ball]"),
            { y: 0 },
            { y: -7, duration: 0.22, stagger: 0.06, yoyo: true, repeat: 1, ease: "power2.out", overwrite: true },
        );
    };

    const moveIndicator = (link: HTMLElement) => {
        if (!indicatorRef.current) return;
        gsap.to(indicatorRef.current, { x: link.offsetLeft, width: link.offsetWidth, opacity: 1, duration: reduced ? 0 : 0.35, ease: "power3.out" });
    };
    const hideIndicator = () => {
        if (indicatorRef.current) gsap.to(indicatorRef.current, { opacity: 0, duration: reduced ? 0 : 0.25 });
    };

    return (
        <header
            className={`print:hidden pointer-events-none sticky top-0 z-30 px-[clamp(12px,2vw,24px)] py-3 transition-transform duration-[350ms] ease-out ${hidden && !isOpen ? "-translate-y-[130%]" : ""}`}
        >
            <div
                aria-hidden
                onClick={() => setIsOpen(false)}
                className={`fixed inset-0 bg-ink/20 transition-opacity duration-300 lg:hidden ${isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
            />

            <div
                className={`pointer-events-auto relative mx-auto grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 rounded-pill border border-ink/8 pl-[22px] pr-2.5 shadow-[0_8px_30px_rgba(50,42,37,.07)] backdrop-blur-[16px] backdrop-saturate-[1.2] transition-[max-width,padding,background-color] duration-[400ms] ease-out ${compact ? "max-w-[980px] bg-canvas/86 py-1.5" : "max-w-[1180px] bg-canvas/72 py-2.5"}`}
            >
                <NavLink
                    ref={logoRef}
                    to="/"
                    aria-label="Wasfa home"
                    onPointerEnter={hopLogo}
                    className={`col-start-1 origin-left justify-self-start rounded-[8px] transition-transform duration-300 ${HEADER_FOCUS} ${compact ? "scale-[.86]" : ""}`}
                >
                    <WasfaLogo />
                </NavLink>

                <nav aria-label="Main" onPointerLeave={hideIndicator} className="relative col-start-2 hidden items-center gap-1 text-[15px] lg:flex">
                    {/* The chip that slides to the hovered link. */}
                    <span ref={indicatorRef} aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-0 rounded-pill bg-ink/8 opacity-0" />
                    {main.map((item) => (
                        <NavEntryLink
                            key={item.name}
                            entry={item}
                            onPointerEnter={(e) => moveIndicator(e.currentTarget)}
                            className={(active) => `relative whitespace-nowrap rounded-pill px-[clamp(10px,1.1vw,15px)] py-2 transition-colors ${HEADER_FOCUS} ${active ? "bg-mustard text-ink" : "text-ink"}`}
                        >
                            {item.name}
                        </NavEntryLink>
                    ))}
                </nav>

                <div className="col-start-3 flex items-center justify-end gap-3.5 text-[15px]">
                    <div className="hidden items-center gap-3.5 lg:flex">
                        {!isLoggedIn && account.map((item) => (
                            <NavEntryLink
                                key={item.name}
                                entry={item}
                                className={(active) => `whitespace-nowrap rounded-[8px] transition-colors ${HEADER_FOCUS} ${active ? "text-primary" : "text-ink hover:text-primary"}`}
                            >
                                {item.name}
                            </NavEntryLink>
                        ))}
                        {cta && (
                            <NavLink
                                to={cta.path}
                                data-magnet=""
                                className={`whitespace-nowrap rounded-pill bg-ink px-5 py-[11px] text-sm text-canvas transition-colors hover:bg-primary ${HEADER_FOCUS}`}
                            >
                                {cta.name}
                            </NavLink>
                        )}
                        {isLoggedIn && <AccountDropdown username={username} account={account} logout={logout} loggingOut={loggingOut} />}
                    </div>
                    <div className="lg:hidden">
                        <MobileMenuButton isOpen={isOpen} onClick={() => setIsOpen((o) => !o)} />
                    </div>
                </div>
            </div>

            <div
                id="mobile-menu"
                className={`absolute inset-x-[clamp(12px,2vw,24px)] top-full mx-auto -mt-1 max-h-[calc(100dvh-112px)] max-w-[1180px] overflow-y-auto overscroll-contain rounded-[24px] border border-ink/8 bg-canvas/95 shadow-[0_8px_30px_rgba(50,42,37,.1)] backdrop-blur-[16px] transition-[opacity,translate,visibility] duration-300 ease-out lg:hidden ${isOpen ? "pointer-events-auto visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
            >
                <div className="p-2">
                    <NavigationItems onItemClick={() => setIsOpen(false)} />
                </div>
            </div>
        </header>
    );
}
