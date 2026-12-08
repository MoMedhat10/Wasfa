import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { lockScroll } from "@/common/lib/smoothScroll";
import { PLANS, PlanKey } from "@/features/profile/constants";
import { planDiff } from "../data/plans";

interface SwitchDialogProps {
    from: PlanKey;
    to: PlanKey;
    /** "Jan 12, 2027": when the current billing period ends. */
    periodEnd: string | null;
    reduced: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

/** Moving down a plan: shows what the user gives up before sending them to the billing portal. */
export default function SwitchDialog({ from, to, periodEnd, reduced, onClose, onConfirm }: SwitchDialogProps) {
    const dlgRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    const fromLabel = PLANS[from].label;
    const toLabel = PLANS[to].label;
    const diff = planDiff(from, to);
    // Matches the portal configuration: cancelling ends at the close of the period, while a
    // switch between paid plans applies at once and is invoiced (or credited) straight away.
    const body = to === "FREE"
        ? `You’ll keep ${fromLabel}${periodEnd ? ` until ${periodEnd}` : " until the end of this billing period"}, then move to Free. Saved favourites are cleared when it ends. Here’s what changes:`
        : `You’ll move to ${toLabel} straight away. The unused part of ${fromLabel} is credited to your account. Here’s what changes:`;

    useEffect(() => {
        const prev = document.activeElement as HTMLElement | null;
        dlgRef.current?.focus();
        lockScroll(true);
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeRef.current();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            lockScroll(false);
            prev?.focus();
        };
    }, []);

    useLayoutEffect(() => {
        if (reduced || !dlgRef.current) return;
        const t = gsap.from(dlgRef.current, { y: 40, rotation: -3, opacity: 0, duration: 0.4, ease: "back.out(1.6)", clearProps: "transform,opacity" });
        return () => {
            t.kill();
        };
    }, [reduced]);

    // Keep Tab inside the dialog.
    const trap = (e: React.KeyboardEvent) => {
        if (e.key !== "Tab" || !dlgRef.current) return;
        const f = dlgRef.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dlgRef.current)) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    return (
        <div onClick={onClose} className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/45 p-5">
            <div
                ref={dlgRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="dlg-title"
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={trap}
                className="flex w-[min(100%,460px)] flex-col rounded-[4px] border-[1.5px] border-ink bg-paper text-ink shadow-[8px_8px_0_#322a25] outline-none"
            >
                <div className="flex items-center justify-between border-b-[1.5px] border-ink px-[22px] py-3 text-eyebrow font-medium uppercase tracking-[.14em]">
                    <span className="text-primary">Switching plans</span>
                    <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer border-0 bg-transparent py-1 pl-2 pr-0 text-xl leading-none text-ink outline-none focus-visible:shadow-focus">×</button>
                </div>
                <div className="flex flex-col gap-3.5 p-[22px]">
                    <h2 id="dlg-title" className="m-0 font-display text-[34px] font-normal leading-none">Switch to {toLabel}?</h2>
                    <p className="m-0 text-body text-ink-muted">{body}</p>
                    <div className="flex flex-col border-t-[1.5px] border-ink">
                        {diff.map((d) => (
                            <div key={d.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-dashed border-line py-2.5 text-sm">
                                <span>{d.label}</span>
                                <span className="whitespace-nowrap">
                                    <span className="text-ink-muted">{d.from}</span> → <b className="font-medium text-primary">{d.to}</b>
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-auto cursor-pointer whitespace-nowrap rounded-pill border-0 bg-ink px-5 py-[13px] font-body text-body font-medium text-canvas outline-none hover:bg-ink-dark focus-visible:shadow-focus"
                        >
                            Keep {fromLabel}
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            className="flex-auto cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-5 py-[13px] font-body text-body text-ink outline-none hover:bg-[#f3e6cf] focus-visible:shadow-focus"
                        >
                            Continue in billing ↗
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
