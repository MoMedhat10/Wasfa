import { Link } from "react-router-dom";
import { BookOpen, ShoppingBasket, Sparkles, UserRound } from "lucide-react";
import { SUGGESTIONS } from "../constants";
import { PILL, PILL_SOLID } from "./styles";

const SKILLS = [
    { icon: BookOpen, text: "Finds recipes from what’s in your kitchen, or by name, time and rating." },
    { icon: ShoppingBasket, text: "Builds and tidies your shopping list, and asks before removing anything." },
    { icon: UserRound, text: "Answers questions about your plan and your favorites." },
];

/** What guests see on /assistant: what it does, and a way back here after signing in (FD-014). */
export default function AssistantIntro({ next = "/assistant" }: { next?: string }) {
    return (
        <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-[620px] flex-col items-start gap-6 px-5 py-[clamp(32px,8vh,96px)]">
                <span className="grid size-12 place-items-center rounded-full bg-primary-ring text-primary">
                    <Sparkles size={22} aria-hidden />
                </span>
                <div className="flex flex-col gap-2">
                    <h1 className="font-display text-display text-ink">Your kitchen assistant</h1>
                    <p className="text-body text-ink-muted">Chat with Wasfa about what to cook and what to buy.</p>
                </div>

                <ul className="flex flex-col gap-3">
                    {SKILLS.map(({ icon: Icon, text }) => (
                        <li key={text} className="flex items-start gap-3 text-body text-ink">
                            <Icon size={18} aria-hidden className="mt-0.5 flex-none text-primary" />
                            {text}
                        </li>
                    ))}
                </ul>

                <div className="flex flex-col gap-2">
                    <span className="text-eyebrow uppercase tracking-[0.12em] text-ink-subtle">You could ask</span>
                    <ul className="flex flex-wrap gap-2">
                        {SUGGESTIONS.map((text) => (
                            <li key={text} className="rounded-pill border border-line bg-surface px-3.5 py-2 text-sm text-ink-muted">
                                “{text}”
                            </li>
                        ))}
                    </ul>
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
        </div>
    );
}
