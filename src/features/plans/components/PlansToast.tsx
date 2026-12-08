import { Link } from "react-router-dom";

export interface ToastMessage {
    text: string;
    action?: { label: string; to: string };
}

/** The ink pill at the bottom of the page; empty (but still announced) when there's nothing to say. */
export default function PlansToast({ toast }: { toast: ToastMessage | null }) {
    return (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[clamp(16px,3vw,32px)] z-[70] flex justify-center px-4">
            {toast && (
                <div className={`pointer-events-auto flex max-w-full items-center gap-[18px] rounded-pill bg-ink py-2.5 pl-[22px] text-sm text-canvas shadow-[0_14px_40px_rgba(50,42,37,.28)] ${toast.action ? "pr-2.5" : "pr-[22px]"}`}>
                    <span className="min-w-0">{toast.text}</span>
                    {toast.action && (
                        <Link
                            to={toast.action.to}
                            className="whitespace-nowrap rounded-pill bg-mustard px-4 py-2 text-sm font-medium text-ink no-underline outline-none hover:bg-wheat focus-visible:shadow-[0_0_0_3px_var(--color-canvas)]"
                        >
                            {toast.action.label}
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
