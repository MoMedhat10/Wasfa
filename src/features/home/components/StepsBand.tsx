import { useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CtaTarget } from "../constants";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
    { title: "Add your ingredients", body: "Tell us what you have. We match it against every recipe." },
    { title: "Cook along", body: "Clear steps and tips from chefs and home cooks." },
    { title: "Rate & share", body: "Your review helps the next cook pick tonight’s dinner." },
];

export default function StepsBand({ reduced, cta }: { reduced: boolean; cta: CtaTarget }) {
    const navigate = useNavigate();
    const ref = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        if (reduced || !ref.current) return;
        const el = ref.current;
        const ctx = gsap.context(() => {
            gsap.fromTo(el, { clipPath: "inset(0% 4% 0% 4% round 36px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 25%", scrub: true } });
            gsap.from(el.children, { y: 30, opacity: 0, duration: 0.7, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 60%", once: true } });
        }, ref);
        return () => ctx.revert();
    }, [reduced]);

    return (
        <section ref={ref} id="how-it-works" aria-labelledby="steps-title" className="flex flex-col gap-10 bg-ink px-[clamp(24px,5vw,72px)] py-[clamp(40px,6vw,80px)] text-canvas">
            <h2 id="steps-title" className="m-0 max-w-[14em] font-display text-[clamp(32px,3.6vw,52px)] font-normal leading-none">
                From fridge to table in three steps.
            </h2>
            <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-8 p-0">
                {STEPS.map((s, i) => (
                    <li key={s.title} className="flex flex-col gap-2.5 border-t border-canvas/20 pt-[18px]">
                        <span className="font-display text-[44px] leading-none text-mustard" aria-hidden>0{i + 1}</span>
                        <span className="text-[19px] font-medium">{s.title}</span>
                        <span className="text-[15px] leading-normal text-taupe">{s.body}</span>
                    </li>
                ))}
            </ol>
            <div>
                <button
                    type="button"
                    data-magnet
                    onClick={() => navigate(cta.to)}
                    className="cursor-pointer rounded-pill bg-mustard px-6 py-[13px] text-[15px] font-medium text-ink transition-colors hover:bg-wheat"
                >
                    {cta.label}
                </button>
            </div>
        </section>
    );
}
