import { useEffect, useRef } from "react";
import gsap from "gsap";

interface InstructionsProps {
    steps: string[];
    done: Set<number>;
    onToggle: (index: number) => void;
    onReset: () => void;
    reduced: boolean;
}

const LINED_PAPER = "repeating-linear-gradient(transparent 0 31px, #ece2d4 31px 32px)";

export default function Instructions({ steps, done, onToggle, onReset, reduced }: InstructionsProps) {
    const listRef = useRef<HTMLOListElement>(null);
    const doneCount = steps.filter((_, i) => done.has(i)).length;
    const current = steps.findIndex((_, i) => !done.has(i));

    // The highlighted step moved: give it a little pop.
    const prevCurrent = useRef(current);
    useEffect(() => {
        if (prevCurrent.current === current) return;
        prevCurrent.current = current;
        const el = listRef.current?.querySelector('[data-step][data-current="true"]');
        if (!el || reduced) return;
        gsap.fromTo(el, { scale: 0.96, rotation: -0.6 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.2)", clearProps: "transform" });
    }, [current, reduced]);

    const startOver = () => {
        const els = listRef.current ? [...listRef.current.querySelectorAll("[data-step]")] : [];
        if (reduced || !els.length) return onReset();
        gsap.to(els, {
            opacity: 0, y: -6, duration: 0.18, stagger: 0.03, ease: "power2.in",
            onComplete: () => {
                onReset();
                gsap.fromTo(els, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: "power3.out", clearProps: "opacity,transform" });
            },
        });
    };

    return (
        <section className="flex min-w-0 flex-[2.2_1_340px] flex-col gap-3.5 border-l-[1.5px] border-dashed border-line-strong p-[clamp(20px,2.6vw,32px)]">
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="m-0 font-display text-[26px] font-normal">Method</h2>
                <div className="flex items-center gap-3">
                    <span className="whitespace-nowrap text-label text-ink-muted" aria-live="polite">
                        {doneCount === steps.length ? "All done. Eat!" : `${doneCount} of ${steps.length} done`}
                    </span>
                    {doneCount > 0 && (
                        <button
                            type="button"
                            onClick={startOver}
                            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-3 py-[5px] text-label text-ink transition-colors hover:bg-ink hover:text-paper print:hidden"
                        >
                            <span aria-hidden className="text-sm leading-none">↺</span> Start over
                        </button>
                    )}
                </div>
            </div>

            <ol ref={listRef} className="m-0 flex list-none flex-col p-0">
                {steps.map((text, i) => {
                    const isCurrent = i === current;
                    const isDone = done.has(i);
                    return (
                        <li
                            key={i}
                            data-step=""
                            data-current={isCurrent}
                            className={`rounded-[4px] border-[1.5px] transition-[opacity,background-color,border-color,box-shadow,padding,margin] duration-300 ${
                                isCurrent
                                    ? "-mx-3 my-2.5 border-ink bg-butter py-4 pl-3 pr-4 shadow-[4px_4px_0_var(--color-primary)]"
                                    : "m-0 border-transparent p-0"
                            } ${isDone ? "opacity-40" : "opacity-100"}`}
                            style={isCurrent ? undefined : { backgroundImage: LINED_PAPER }}
                        >
                            <button
                                type="button"
                                aria-pressed={isDone}
                                aria-current={isCurrent ? "step" : undefined}
                                onClick={() => onToggle(i)}
                                className="grid w-full cursor-pointer grid-cols-[44px_minmax(0,1fr)] gap-2 border-0 bg-transparent p-0 text-left text-ink"
                            >
                                <span
                                    aria-hidden
                                    className={`size-[34px] rounded-full text-center font-display leading-[34px] transition-colors duration-300 ${
                                        isCurrent ? "mt-0 bg-primary text-[18px] text-paper" : `-mt-px bg-transparent text-2xl ${isDone ? "text-sage" : "text-ink"}`
                                    }`}
                                >
                                    {isDone ? "✓" : i + 1}
                                </span>
                                <span className="flex min-w-0 flex-col gap-2.5">
                                    {isCurrent && (
                                        <span className="text-[11px] font-medium uppercase leading-none tracking-[.16em] text-primary">
                                            Now · step {i + 1} of {steps.length}
                                        </span>
                                    )}
                                    <span className={`text-pretty ${isCurrent ? "text-lg font-medium leading-normal" : "text-base font-normal leading-8"}`}>
                                        {text}
                                    </span>
                                    {isCurrent && (
                                        <span className="flex items-center gap-2 self-start rounded-pill bg-ink px-3.5 py-[7px] text-label font-medium text-paper print:hidden">
                                            Done, next step <span aria-hidden>→</span>
                                        </span>
                                    )}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
            <span className="text-xs text-placeholder print:hidden">Tap a step when it’s done.</span>
        </section>
    );
}
