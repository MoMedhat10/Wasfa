import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { BowlScene } from "@/common/three/bowlScene";
import { CtaTarget } from "../constants";

gsap.registerPlugin(ScrollTrigger);

interface ScrollStoryProps {
    reduced: boolean;
    cta: CtaTarget;
    onBrowse: () => void;
}

const STEPS = [
    { title: "Tell us what’s in the fridge", body: "Eggs, a tomato, half an onion. Each one you add drops into the bowl." },
    { title: "We find what fits", body: "Recipes ranked by how much you already have — best fit first." },
    { title: "Cook it, rate it, share it", body: "Step-by-step instructions. Your rating helps the next cook." },
];

const CAPTIONS = ["eggs · tomato · onion", "matching 3 recipes…", "rated 4.9/5 by food lovers"];

// Illustrative matches that fan out of the bowl in step 2.
const FAN = [
    { name: "Shakshuka", tint: "#f1e3c8", img: "/images/story/shakshuka.webp", match: "you have 3/4" },
    { name: "Menemen", tint: "#f0d9a8", img: "/images/story/menemen.webp", match: "you have 3/4" },
    { name: "Koshari", tint: "#e8cfc0", img: "/images/story/koshari.webp", match: "you have 2/5" },
];

const FILL_ORDER = [0, 1, 2, 3, 4];

/** Pinned "how it works" story: scrolling fills the bowl, then fans out matches. */
export default function ScrollStory({ reduced, cta, onBrowse }: ScrollStoryProps) {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const sectionRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const progress = useRef(0);
    const reducedRef = useRef(reduced);
    reducedRef.current = reduced;

    useLayoutEffect(() => {
        const stage = stageRef.current;
        if (!stage || !sectionRef.current) return;

        let bowl: BowlScene | null = null;
        let disposed = false;
        let filled = -1, simmer = -1, hopped = false;

        // three.js is big, and many visitors never leave the hero: it's downloaded on the first scroll, or once the stage is
        // in view. Not "when near": the stage starts just below the fold, so any margin would load it straight away.
        const loadBowl = () => {
            stopWaiting();
            import("@/common/three/bowlScene")
                .then(({ createBowlScene }) => {
                    if (disposed) return;
                    // Below 768px the fan cards are hidden, so lift the bowl into the middle of the panel.
                    const rootY = window.matchMedia("(min-width: 768px)").matches ? -0.35 : 0.55;
                    bowl = createBowlScene(stage, () => reducedRef.current, { rootY, getSpin: () => progress.current });
                    // Catch up with wherever the visitor has scrolled to.
                    if (filled >= 0) bowl.sync({ filled, simmer: simmer as 0 | 1, order: FILL_ORDER });
                })
                .catch((err) => {
                    // No WebGL, or the download failed: the stage stays a plain sand panel with the fan cards.
                    console.warn("Home bowl unavailable:", err);
                });
        };
        // Arriving from a scrolled page can fire a scroll event back to the top; that isn't the visitor scrolling.
        const onScroll = () => {
            if (window.scrollY > 0) loadBowl();
        };
        const inView = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) loadBowl();
        });
        const stopWaiting = () => {
            window.removeEventListener("scroll", onScroll);
            inView.disconnect();
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        inView.observe(stage);

        let hopTimer: ReturnType<typeof setTimeout> | undefined;

        const ctx = gsap.context(() => {
            const fan = gsap.timeline({ paused: true }).fromTo(
                "[data-fan]",
                { scale: 0.2, opacity: 0, x: 0, y: 120, rotation: 0 },
                {
                    scale: 1, opacity: 1,
                    x: (i) => [-1, 0, 1][i] * Math.min(150, stage.clientWidth * 0.28), y: (i) => [26, 0, 26][i], rotation: (i) => [-8, 0, 8][i],
                    duration: 1, stagger: 0.15, ease: "back.out(1.5)",
                },
            );

            const onProgress = (p: number) => {
                progress.current = p;
                const n = p < 0.05 ? 0 : p < 0.33 ? Math.min(3, 1 + Math.floor((p - 0.05) / 0.09)) : p < 0.66 ? 3 : 5;
                const s = p >= 0.36 && p < 0.66 ? 1 : 0;
                if (n !== filled || s !== simmer) {
                    filled = n;
                    simmer = s;
                    bowl?.sync({ filled: n, simmer: s as 0 | 1, order: FILL_ORDER });
                }
                fan.progress(Math.max(0, Math.min(1, (p - 0.38) / 0.24)));
                if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
                if (p > 0.72 && !hopped) {
                    hopped = true;
                    hopTimer = setTimeout(() => bowl?.hop(), 700);
                }
                if (p < 0.68) hopped = false;
                setStep(p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
            };

            const st = ScrollTrigger.create({
                trigger: sectionRef.current,
                start: "top top",
                end: "bottom bottom",
                onUpdate: (self) => onProgress(self.progress),
            });
            onProgress(st.progress);
        }, sectionRef);

        return () => {
            disposed = true;
            stopWaiting();
            clearTimeout(hopTimer);
            ctx.revert();
            bowl?.dispose();
        };
    }, []);

    return (
        <section ref={sectionRef} aria-label="How Wasfa works" className="relative h-[340vh]">
            <div className="sticky top-0 grid h-screen grid-cols-1 grid-rows-[auto_minmax(0,1fr)] items-stretch gap-[clamp(16px,3vw,48px)] px-[clamp(20px,4vw,56px)] pb-7 pt-[76px] lg:grid-cols-2 lg:grid-rows-1">
                <div className="flex flex-col justify-center gap-[clamp(14px,3vh,44px)]">
                    {STEPS.map((s, i) => (
                        <div
                            key={s.title}
                            aria-current={step === i ? "step" : undefined}
                            className="flex flex-col gap-2 transition-opacity duration-[400ms]"
                            style={{ opacity: step === i ? 1 : 0.22 }}
                        >
                            <span className="text-eyebrow font-medium tracking-[.14em] text-primary">0{i + 1}</span>
                            <h2 className="m-0 font-display text-[clamp(28px,3.4vw,46px)] font-normal leading-[1.02]">{s.title}</h2>
                            {/* On small screens only the active step keeps its body, so the bowl stays in view. */}
                            <p className={`m-0 max-w-[26em] text-base leading-normal text-ink-muted ${step === i ? "" : "max-lg:hidden"}`}>{s.body}</p>
                            {i === 2 && (
                                <div className="mt-2 flex flex-wrap gap-2.5" style={{ pointerEvents: step === 2 ? "auto" : "none" }}>
                                    <button
                                        type="button"
                                        data-magnet
                                        tabIndex={step === 2 ? 0 : -1}
                                        onClick={() => navigate(cta.to)}
                                        className="cursor-pointer whitespace-nowrap rounded-pill bg-primary px-[22px] py-3 text-[15px] font-medium text-white transition-colors hover:bg-primary-hover"
                                    >
                                        {cta.label}
                                    </button>
                                    <button
                                        type="button"
                                        data-magnet
                                        tabIndex={step === 2 ? 0 : -1}
                                        onClick={onBrowse}
                                        className="cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-[22px] py-3 text-[15px] text-ink transition-colors hover:bg-ink hover:text-canvas"
                                    >
                                        Browse recipes
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                    <div className="h-0.5 max-w-[320px] overflow-hidden rounded-sm bg-track" aria-hidden>
                        <div ref={barRef} className="h-full origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
                    </div>
                </div>

                <div ref={stageRef} className="relative min-h-[220px] overflow-hidden rounded-[28px] bg-surface-muted lg:min-h-[360px]" aria-hidden>
                    {FAN.map((f) => (
                        <div
                            key={f.name}
                            data-fan
                            className="absolute left-1/2 top-[9%] z-[1] -ml-[75px] hidden w-[150px] rounded-[14px] bg-surface p-1.5 opacity-0 shadow-[0_10px_30px_rgba(50,42,37,.14)] md:block"
                        >
                            <div className="h-[84px] overflow-hidden rounded-[9px]" style={{ backgroundColor: f.tint }}>
                                <img src={f.img} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />
                            </div>
                            <div className="flex flex-col gap-px px-1 pb-0.5 pt-1.5">
                                <span className="font-display text-[15px]">{f.name}</span>
                                <span className="text-[11px] text-success">{f.match}</span>
                            </div>
                        </div>
                    ))}
                    <div className="absolute bottom-5 left-6 z-[1] text-xs text-ink-muted">{CAPTIONS[step]}</div>
                </div>
            </div>
        </section>
    );
}
