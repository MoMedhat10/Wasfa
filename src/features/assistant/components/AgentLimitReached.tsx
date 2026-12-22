import { useEffect } from "react";
import { Link } from "react-router-dom";
import useNow from "../hooks/useNow";
import { MessageQuota } from "../types";
import { agentOffer } from "../utils/quota";
import { PILL_SOLID } from "./styles";

interface Props {
    quota: MessageQuota;
    /** True when the limit was just hit (a 429): announced as an alert. False when the page opened at the limit. */
    justHit: boolean;
    /** Asks the server for the new count; called each minute once the reset time has passed. */
    onReset: () => void;
}

/**
 * Today's messages are used up: this replaces the composer (FD-031). The thread stays readable,
 * and an approval card still works (deciding is free). The composer returns after the reset.
 */
export default function AgentLimitReached({ quota, justHit, onReset }: Props) {
    const now = useNow(60_000);
    const due = now >= Date.parse(quota.resetAt);
    useEffect(() => {
        if (due) onReset();
    }, [due, now, onReset]);

    const { body, cta } = agentOffer(quota);
    return (
        <div className="border-t border-line bg-canvas px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
            <section
                role={justHit ? "alert" : undefined}
                aria-label="Daily messages used up"
                className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-2.5 rounded-[4px] border-[1.5px] border-dashed border-line-strong px-5 py-5 text-center"
            >
                <h2 className="m-0 font-display text-[clamp(22px,2.4vw,28px)] font-normal leading-[1.1]">
                    That’s your {quota.limit} messages for today.
                </h2>
                <p className="m-0 max-w-[32em] text-body text-ink-muted">{body}</p>
                {cta && (
                    <Link to={cta.to} className={PILL_SOLID}>
                        {cta.label}
                    </Link>
                )}
            </section>
        </div>
    );
}
