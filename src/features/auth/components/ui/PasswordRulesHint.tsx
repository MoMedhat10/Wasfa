import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import { passwordRules } from "../../schemas";

const CLOSE_DELAY_MS = 120;

/**
 * "?" button beside the Password label. Hover (mouse), focus (keyboard) or tap
 * (touch) shows the password rules with live ticks for the current value.
 */
export default function PasswordRulesHint({ value }: { value: string }) {
    const [open, setOpen] = useState(false);
    const [pinned, setPinned] = useState(false);
    const popoverId = useId();
    const wrapRef = useRef<HTMLSpanElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);
    const closeTimer = useRef<ReturnType<typeof setTimeout>>();
    const reduced = useReducedMotion();

    const show = () => {
        clearTimeout(closeTimer.current);
        setOpen(true);
    };
    const hide = () => {
        clearTimeout(closeTimer.current);
        setOpen(false);
        setPinned(false);
    };
    const hideSoon = () => {
        if (pinned) return;
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
    };

    // Escape and outside clicks close it.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
        const onPointerDown = (e: PointerEvent) => {
            if (!wrapRef.current?.contains(e.target as Node)) hide();
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [open]);

    useEffect(() => () => clearTimeout(closeTimer.current), []);

    useLayoutEffect(() => {
        if (!open || reduced || !popoverRef.current) return;
        const tween = gsap.fromTo(popoverRef.current, { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.18, ease: "power2.out" });
        return () => { tween.kill(); };
    }, [open, reduced]);

    return (
        <span
            ref={wrapRef}
            className="relative inline-flex"
            onPointerEnter={(e) => { if (e.pointerType === "mouse") show(); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") hideSoon(); }}
        >
            <button
                type="button"
                aria-label="Password requirements"
                aria-expanded={open}
                aria-controls={popoverId}
                onClick={() => {
                    if (pinned) hide();
                    else { setPinned(true); show(); }
                }}
                onFocus={show}
                onBlur={(e) => {
                    if (!wrapRef.current?.contains(e.relatedTarget as Node)) hideSoon();
                }}
                className="flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-full border border-line-strong bg-transparent p-0 text-[11px] font-semibold leading-none text-ink-subtle hover:border-ink-subtle hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
            >
                ?
            </button>

            {open && (
                <div
                    ref={popoverRef}
                    id={popoverId}
                    role="tooltip"
                    className="absolute left-0 top-full z-20 mt-2 w-60 rounded-control border border-line bg-surface p-3 shadow-[0_8px_24px_rgba(50,42,37,0.12)]"
                >
                    <p className="m-0 mb-2 text-xs font-semibold text-ink">Your password needs</p>
                    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                        {passwordRules.map((rule) => {
                            const ok = rule.test(value);
                            return (
                                <li key={rule.label} className={`flex items-center gap-2 text-[13px] ${ok ? "text-ink" : "text-ink-subtle"}`}>
                                    <span
                                        aria-hidden="true"
                                        className={`flex h-4 w-4 flex-none items-center justify-center rounded-full border text-[10px] leading-none text-white transition-colors duration-200 ${ok ? "border-success bg-success" : "border-line-strong bg-transparent"}`}
                                    >
                                        {ok ? "✓" : ""}
                                    </span>
                                    {rule.label}
                                    <span className="sr-only">{ok ? " — done" : " — not yet"}</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </span>
    );
}
