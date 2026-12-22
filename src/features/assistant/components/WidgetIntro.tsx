import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { PILL, PILL_SOLID } from "./styles";

/** What guests see in the widget: a short pitch and a way back to this page after signing in (FD-047, FD-014). */
export default function WidgetIntro({ next }: { next: string }) {
    return (
        <div data-widget-intro="" className="flex min-h-0 flex-1 flex-col items-start gap-4 overflow-y-auto px-4 py-5">
            <span className="grid size-10 place-items-center rounded-full bg-primary-ring text-primary">
                <Sparkles size={18} aria-hidden />
            </span>
            <div className="flex flex-col gap-2">
                <h3 className="font-display text-caption-lg text-ink">Your kitchen assistant</h3>
                <p className="text-body text-ink-muted">
                    Finds recipes from what you have, tidies your shopping list, and answers questions about your plan.
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Link to={`/login?next=${encodeURIComponent(next)}`} className={PILL_SOLID}>
                    Sign in to chat
                </Link>
                <Link to="/register" className={PILL}>
                    Create an account
                </Link>
            </div>
        </div>
    );
}
