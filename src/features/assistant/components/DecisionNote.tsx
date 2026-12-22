import { Check, X } from "lucide-react";
import MessageContent from "./MessageContent";

/** A muted line recording what the user decided (FD-028). It lasts until the page reloads. */
export default function DecisionNote({ approve, summary }: { approve: boolean; summary: string }) {
    return (
        <div role="status" className="flex items-start gap-2 px-1 text-label text-ink-muted">
            {approve ? (
                <Check size={15} aria-hidden className="mt-0.5 flex-none text-success" />
            ) : (
                <X size={15} aria-hidden className="mt-0.5 flex-none text-danger" />
            )}
            <span className="flex-none font-medium">{approve ? "Approved:" : "Rejected:"}</span>
            <MessageContent markdown={summary} className="min-w-0 text-label text-ink-muted" />
        </div>
    );
}
