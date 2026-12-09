import { useLayoutEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PlanTitle, useSubscribe } from "@/features/plans/hooks/useSubscribe";
import { ORDER } from "@/features/plans/data/plans";

gsap.registerPlugin(ScrollTrigger);

const PRO_FEATURES = [
    "Unlimited searches",
    "All premium recipes",
    "Save up to 20 favourites",
    "No ads",
    "Early access to new features",
    "Advanced filters",
];

interface SlimPlan {
    title: PlanTitle;
    price: string;
    period: string;
    searches: string;
    summary: string;
    cta: string;
    primary: boolean;
}

const SLIM: SlimPlan[] = [
    { title: "Free", price: "$0", period: "forever", searches: "10 searches / month", summary: "Basic recipes, ratings and community access.", cta: "Get started free", primary: false },
    { title: "Basic", price: "$10", period: "/ month", searches: "50 searches / month", summary: "More premium recipes, advanced filters, 10 favourites.", cta: "Upgrade to Basic", primary: true },
];

export default function PlansSection({ reduced }: { reduced: boolean }) {
    const navigate = useNavigate();
    const { subscribe, loading, isCurrent, isLoggedIn, plan: userPlan, userLoading, user } = useSubscribe();
    const scopeRef = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        if (reduced) return;
        const mm = gsap.matchMedia(scopeRef);
        const reveal = (side: boolean) => {
            const glowDrift = () => gsap.to("[data-glow]", { xPercent: -12, yPercent: 10, duration: 6, yoyo: true, repeat: -1, ease: "sine.inOut" });
            const tl = gsap.timeline({ scrollTrigger: { trigger: "#plans", start: "top 80%", once: true } });
            if (side) {
                tl.from("[data-pro]", { x: -60, opacity: 0, duration: 0.9, ease: "power3.out", clearProps: "transform,opacity" })
                    .from("[data-slim]", { x: 60, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity" }, "<0.15");
            } else {
                tl.from("[data-pro], [data-slim]", { y: 40, opacity: 0, duration: 0.8, stagger: 0.14, ease: "power3.out", clearProps: "transform,opacity" });
            }
            tl.from("[data-pro-ft]", { y: 10, opacity: 0, duration: 0.45, stagger: 0.06, ease: "power2.out", clearProps: "transform,opacity" }, side ? "<0.3" : 0.3)
                .from("[data-glow]", { scale: 0.4, opacity: 0, duration: 1.4, ease: "power2.out", onComplete: glowDrift }, "<")
                .from("[data-guarantee]", { opacity: 0, duration: 0.6, clearProps: "opacity" }, "<0.3");
        };
        mm.add("(min-width: 1024px)", () => reveal(true));
        mm.add("(max-width: 1023.98px)", () => reveal(false));
        return () => mm.revert();
    }, [reduced]);

    // Until the signed-in user has loaded, their plan reads as FREE; hold the buttons so a paying
    // user can't start a checkout the server would refuse.
    // A declined card: getUserPlan reads FREE here, so plan changes would look open. Send these users to
    // the Plans page, which only offers "Update payment".
    const pastDue = user?.subscription?.status === "past_due";
    const proCurrent = isLoggedIn && !userLoading && !pastDue && isCurrent("Pro");
    const fixBilling = { label: "Fix billing on Plans page", disabled: false, onClick: () => navigate("/plans") };

    const slimAction = (plan: SlimPlan) => {
        if (userLoading) return { label: plan.cta, disabled: true, onClick: undefined };
        if (pastDue && plan.title !== "Free") return fixBilling;
        const current = isLoggedIn && !pastDue && isCurrent(plan.title);
        if (current) return { label: "Current plan", disabled: true, onClick: undefined };
        // A downgrade goes through the Plans page, which explains what the user gives up first.
        if (plan.title !== "Free" && isLoggedIn && ORDER.indexOf(userPlan) > ORDER.indexOf(plan.title.toUpperCase() as typeof userPlan)) {
            return { label: "Switch on Plans page", disabled: false, onClick: () => navigate("/plans") };
        }
        if (plan.title === "Free") {
            return isLoggedIn
                ? { label: "Manage plan", disabled: false, onClick: () => navigate("/profile") }
                : { label: plan.cta, disabled: false, onClick: () => navigate("/register") };
        }
        return { label: loading === plan.title ? "Redirecting…" : plan.cta, disabled: loading !== null, onClick: () => subscribe(plan.title) };
    };

    return (
        <section
            ref={scopeRef}
            id="premium"
            aria-labelledby="plans-title"
            className="mx-[clamp(16px,2vw,24px)] flex flex-col gap-[clamp(32px,4vw,56px)] overflow-hidden rounded-[32px] bg-wheat px-[clamp(24px,5vw,72px)] py-[clamp(40px,6vw,88px)]"
        >
            <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex max-w-[640px] flex-col gap-3">
                    <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Plans</span>
                    <h2 id="plans-title" className="m-0 font-display text-[clamp(36px,4.4vw,64px)] font-normal leading-none text-balance">Cook without limits.</h2>
                    <p className="m-0 max-w-[32em] text-[17px] leading-normal text-ink-muted">
                        Start free with 10 searches a month. Go Pro when your pantry outgrows it.
                    </p>
                </div>
                <Link to="/plans" className="text-[15px] text-ink underline underline-offset-4 hover:text-primary">Compare all plans →</Link>
            </div>

            <div id="plans" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-stretch gap-[clamp(14px,2vw,24px)]">
                <div data-pro className="relative flex flex-col gap-7 overflow-hidden rounded-[28px] bg-ink p-[clamp(28px,3.4vw,48px)] text-canvas">
                    <div
                        data-glow
                        aria-hidden
                        className="pointer-events-none absolute -right-[30%] -top-[40%] aspect-square w-[80%] rounded-full bg-[radial-gradient(circle,rgba(220,162,74,.35),rgba(220,162,74,0)_65%)]"
                    />
                    <div className="relative flex items-center justify-between gap-3">
                        <span className="text-[17px] font-medium">Pro</span>
                        <span className="whitespace-nowrap rounded-pill bg-mustard px-3 py-[5px] text-xs font-medium text-ink">Most popular</span>
                    </div>
                    <div className="relative flex flex-col gap-2">
                        <div className="flex flex-wrap items-baseline gap-2.5">
                            <span className="font-display text-[clamp(64px,7vw,104px)] leading-[.9] tracking-[-.02em]">$20</span>
                            <span className="text-[15px] text-taupe">per month</span>
                        </div>
                        <span className="text-base text-mustard">Unlimited searches</span>
                    </div>
                    <div className="relative h-px bg-canvas/15" />
                    <ul className="relative m-0 grid flex-1 list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] content-start gap-x-6 gap-y-3 p-0">
                        {PRO_FEATURES.map((ft) => (
                            <li key={ft} data-pro-ft className="flex gap-2.5 text-[15px] leading-[1.4]">
                                <span className="flex-none text-mustard" aria-hidden>✓</span>
                                <span className="min-w-0 flex-1">{ft}</span>
                            </li>
                        ))}
                    </ul>
                    <button
                        type="button"
                        data-magnet
                        disabled={proCurrent || userLoading || loading !== null}
                        onClick={pastDue ? fixBilling.onClick : () => subscribe("Pro")}
                        className="relative cursor-pointer self-start whitespace-nowrap rounded-pill bg-mustard px-7 py-[15px] text-base font-medium text-ink transition-colors hover:bg-wheat disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {pastDue ? fixBilling.label : proCurrent ? "Current plan" : loading === "Pro" ? "Redirecting…" : "Upgrade to Pro"}
                    </button>
                </div>

                <div className="flex flex-col gap-[clamp(14px,2vw,24px)]">
                    {SLIM.map((plan) => {
                        const action = slimAction(plan);
                        return (
                            <div key={plan.title} data-slim className="flex flex-1 flex-col justify-between gap-5 rounded-[24px] bg-canvas p-[clamp(22px,2.4vw,32px)] transition-colors duration-300 hover:bg-[#fffaf3]">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex min-w-0 flex-col gap-1">
                                        <span className="text-[17px] font-medium">{plan.title}</span>
                                        <span className="text-sm text-primary">{plan.searches}</span>
                                    </div>
                                    <div className="flex flex-none items-baseline gap-1.5">
                                        <span className="font-display text-[clamp(36px,3.4vw,48px)] leading-none">{plan.price}</span>
                                        <span className="text-[13px] text-ink-muted">{plan.period}</span>
                                    </div>
                                </div>
                                <span className="text-[15px] leading-normal text-ink-muted">{plan.summary}</span>
                                <button
                                    type="button"
                                    data-magnet
                                    disabled={action.disabled}
                                    onClick={action.onClick}
                                    className={`cursor-pointer self-start whitespace-nowrap rounded-pill px-[22px] py-3 text-[15px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${plan.primary ? "bg-primary text-white hover:bg-primary-hover" : "border-[1.5px] border-ink bg-transparent text-ink hover:bg-ink hover:text-canvas"}`}
                                >
                                    {action.label}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <span data-guarantee className="text-center text-sm text-ink-muted">Cancel anytime · No card needed for Free · Prices in USD</span>
        </section>
    );
}
