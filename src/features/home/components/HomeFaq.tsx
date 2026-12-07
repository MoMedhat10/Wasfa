import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FAQS } from "@/features/plans/data/faqs";

gsap.registerPlugin(ScrollTrigger);

const sentences = (text: string) => text.split(/(?<=\.)\s+/);

export default function HomeFaq({ reduced }: { reduced: boolean }) {
    const [open, setOpen] = useState(0);
    const scopeRef = useRef<HTMLElement>(null);
    const mounted = useRef(false);

    useLayoutEffect(() => {
        if (reduced) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-faq]", { y: 20, opacity: 0, duration: 0.5, stagger: 0.07, ease: "power2.out", clearProps: "transform,opacity", scrollTrigger: { trigger: scopeRef.current, start: "top 80%", once: true } });
        }, scopeRef);
        return () => ctx.revert();
    }, [reduced]);

    // Answer lines blur in one after another when a question opens.
    useLayoutEffect(() => {
        if (!mounted.current) {
            mounted.current = true;
            return;
        }
        if (open < 0 || reduced || !scopeRef.current) return;
        const lines = scopeRef.current.querySelectorAll('[data-open="true"] [data-line]');
        const tween = gsap.fromTo(lines, { y: 12, opacity: 0, filter: "blur(4px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.5, stagger: 0.14, delay: 0.12, ease: "power2.out", overwrite: true });
        return () => { tween.kill(); };
    }, [open, reduced]);

    return (
        <section
            ref={scopeRef}
            id="faq"
            aria-labelledby="faq-title"
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] items-start gap-[clamp(32px,5vw,80px)] px-[clamp(20px,4vw,56px)] py-[clamp(64px,9vw,128px)]"
        >
            <div className="flex flex-col gap-3.5 md:sticky md:top-24">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">FAQ</span>
                <h2 id="faq-title" className="m-0 font-display text-[clamp(36px,4.4vw,64px)] font-normal leading-none">Questions, answered.</h2>
                <p className="m-0 text-base leading-normal text-ink-muted">
                    Still deciding? <Link to="/plans" className="text-primary hover:text-primary-hover">See every plan side by side</Link>.
                </p>
            </div>

            <div className="flex flex-col">
                {FAQS.map((faq, i) => {
                    const on = open === i;
                    const panelId = `faq-panel-${i}`;
                    return (
                        <div key={faq.question} data-faq data-open={on} className="border-t border-line">
                            <button
                                type="button"
                                aria-expanded={on}
                                aria-controls={panelId}
                                onClick={() => setOpen(on ? -1 : i)}
                                className="flex w-full cursor-pointer items-center justify-between gap-5 border-none bg-transparent py-6 text-left font-display text-[clamp(20px,1.9vw,26px)] leading-[1.2] text-ink"
                            >
                                <span className="min-w-0 flex-1">{faq.question}</span>
                                <span
                                    aria-hidden
                                    className={`flex h-9 w-9 flex-none items-center justify-center rounded-full border-[1.5px] border-ink font-body text-xl transition-[transform,background-color,color] duration-[350ms] ${on ? "rotate-45 bg-ink text-canvas" : "bg-transparent text-ink"}`}
                                >
                                    +
                                </span>
                            </button>
                            <div
                                id={panelId}
                                role="region"
                                aria-hidden={!on}
                                className="grid transition-[grid-template-rows] duration-[400ms] ease-in-out"
                                style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                            >
                                <div className="overflow-hidden">
                                    <div className="flex flex-col gap-1 pb-[26px] pr-14 text-base leading-[1.6] text-ink-muted">
                                        {sentences(faq.answer).map((line) => <span key={line} data-line>{line}</span>)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div className="border-t border-line" />
            </div>
        </section>
    );
}
