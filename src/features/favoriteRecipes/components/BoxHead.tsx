import { Link } from "react-router-dom";
import { PLANS, PlanKey } from "@/features/profile/constants";

interface Meter {
    plan: Exclude<PlanKey, "FREE">;
    used: number;
}

/** Page heading; once the box has loaded it also shows how many of the plan's slots are taken. */
export default function BoxHead({ meter }: { meter?: Meter }) {
    return (
        <section data-fav-head="" aria-labelledby="fav-title" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="flex min-w-0 flex-col gap-2.5">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-primary">Saved recipes</span>
                <h1 id="fav-title" className="m-0 font-display text-[clamp(44px,6vw,84px)] font-normal leading-[.95] tracking-[-.02em]">
                    Your recipe box
                </h1>
            </div>
            {meter && <SlotMeter {...meter} />}
        </section>
    );
}

function SlotMeter({ plan, used }: Meter) {
    const { label, capacity } = PLANS[plan];
    const full = used >= capacity;
    // A user who moved down from Pro can hold more than their cap; give each card a slot.
    const slots = Math.max(capacity, used);

    return (
        <div className="flex max-w-full flex-none flex-col items-end gap-2">
            <span className="whitespace-nowrap text-[15px] text-ink-muted">
                <span className={`font-display text-[28px] ${full ? "text-primary" : "text-ink"}`}>{used}</span> of {capacity} cards · {label}
            </span>
            <div aria-hidden className="flex max-w-full flex-wrap justify-end gap-1">
                {Array.from({ length: slots }, (_, i) => (
                    <span
                        key={i}
                        data-slot=""
                        className={`h-[22px] w-3.5 rounded-[2px] border-[1.5px] ${
                            i < used
                                ? full ? "border-primary bg-primary" : "border-ink bg-ink"
                                : "border-dashed border-[#c9b9a6] bg-transparent"
                        }`}
                    />
                ))}
            </div>
            {plan === "BASIC" && !full && (
                <Link to="/plans" className="whitespace-nowrap text-sm text-primary hover:text-primary-hover">
                    Need more room? Pro holds {PLANS.PRO.capacity} →
                </Link>
            )}
        </div>
    );
}
