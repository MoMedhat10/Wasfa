import { useId } from "react";
import { Loader2 } from "lucide-react";
import useNow from "../hooks/useNow";
import { PendingAction } from "../types";
import { expiryLabel } from "../utils/pending";
import MessageContent from "./MessageContent";
import { PILL } from "./styles";

interface Props {
    action: PendingAction;
    onDecide: (approve: boolean) => void;
    /** A decision is on its way to the server. */
    deciding: boolean;
    /** Which button shows the spinner: true for Approve. */
    decidingApprove?: boolean;
    /** A message is being answered: the server would refuse a decision now (FD-026). */
    blocked: boolean;
}

/**
 * The change the assistant is waiting on, with Approve and Reject (FD-025).
 * Announced by the thread's live region; it never takes focus, so typing isn't interrupted.
 */
export default function PendingActionCard({ action, onDecide, deciding, decidingApprove, blocked }: Props) {
    const now = useNow(30_000);
    const expiry = expiryLabel(action.expiresAt, now);
    const expired = expiry === null;
    const disabled = deciding || blocked || expired;
    const id = useId();

    const spinner = <Loader2 size={15} aria-hidden className="animate-spin motion-reduce:animate-none" />;

    return (
        <div
            role="group"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-summary ${id}-expiry`}
            className="flex flex-col gap-3 rounded-[18px] border border-line bg-paper px-4 py-4"
        >
            <span id={`${id}-title`} className="text-eyebrow uppercase tracking-[0.12em] text-ink-subtle">
                Waiting for your OK
            </span>
            <div id={`${id}-summary`}>
                <MessageContent markdown={action.summary} />
            </div>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onDecide(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-pill border-[1.5px] border-danger bg-danger px-4 py-1.5 text-sm text-canvas outline-none transition-colors hover:border-ink hover:bg-ink focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-danger disabled:hover:bg-danger"
                >
                    {deciding && decidingApprove === true && spinner}
                    {deciding && decidingApprove === true ? "Approving…" : "Approve"}
                </button>
                <button type="button" disabled={disabled} onClick={() => onDecide(false)} className={PILL}>
                    {deciding && decidingApprove === false && spinner}
                    {deciding && decidingApprove === false ? "Rejecting…" : "Reject"}
                </button>
            </div>
            <p id={`${id}-expiry`} className="text-label text-ink-muted">
                {expired
                    ? "This request expired. Ask again if you still want it."
                    : `${expiry} · Sending a new message cancels this.`}
            </p>
        </div>
    );
}
