import { NOTE_PAPER, NOTE_TILT } from "@/features/profile/constants";
import { NOTE_SHADOW, noteHover } from "@/features/recipe/hooks/useRecipeMotion";
import { FAQS } from "../data/faqs";

/** "Questions": the FAQ pinned up as sticky notes that swing when hovered. */
export default function FaqNotes({ reduced }: { reduced: boolean }) {
    return (
        <section aria-labelledby="faq-title" className="flex flex-col gap-[clamp(24px,3vw,36px)]">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                    <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Before you pick</span>
                    <h2 id="faq-title" className="m-0 font-display text-[clamp(36px,4vw,56px)] font-normal leading-none tracking-[-.015em]">Questions</h2>
                </div>
                <a
                    href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL}`}
                    className="flex items-center gap-2 whitespace-nowrap rounded-pill border-[1.5px] border-ink px-4 py-[9px] text-sm text-ink no-underline transition-colors outline-none hover:bg-ink hover:text-canvas focus-visible:shadow-focus"
                >
                    Ask us something else <span aria-hidden>→</span>
                </a>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-[clamp(22px,2.6vw,32px)]">
                {FAQS.map((f, i) => {
                    const tilt = NOTE_TILT[i % NOTE_TILT.length];
                    return (
                        <div
                            key={f.question}
                            data-note=""
                            onMouseEnter={(e) => noteHover(e.currentTarget, true, tilt, reduced)}
                            onMouseLeave={(e) => noteHover(e.currentTarget, false, tilt, reduced)}
                            className="flex flex-col gap-2.5 px-[18px] pb-[18px] pt-5"
                            style={{ background: NOTE_PAPER[i % NOTE_PAPER.length], transform: `rotate(${tilt}deg)`, transformOrigin: "50% 0", boxShadow: NOTE_SHADOW }}
                        >
                            <h3 className="m-0 font-display text-[22px] font-normal leading-[1.15] [text-wrap:balance]">{f.question}</h3>
                            <p className="m-0 text-body leading-[1.55] text-[#4a3f38] [text-wrap:pretty]">{f.answer}</p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
