import { CSSProperties } from "react";
import { PLANS, PlanKey } from "../constants";

interface LibraryCardProps {
    name: string;
    email: string;
    joinedAt: string;
    plan: PlanKey;
    noteCount: number;
    savedCount: number;
    /** Mean of the ratings the user has given, or null when they have none. */
    avgGiven: number | null;
}

const RULED = "repeating-linear-gradient(transparent 0 39px, #ece2d4 39px 40px)";

const memberSince = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

function Stat({ value, label, accent = false, last = false }: { value: string | number; label: string; accent?: boolean; last?: boolean }) {
    return (
        <div className={`flex flex-col gap-0.5 px-[clamp(16px,2.4vw,28px)] py-3 ${last ? "" : "border-r border-line"}`}>
            <span className={`whitespace-nowrap font-display text-[30px] leading-none ${accent ? "text-amber" : ""}`}>{value}</span>
            <span className="whitespace-nowrap text-label text-ink-muted">{label}</span>
        </div>
    );
}

export default function LibraryCard({ name, email, joinedAt, plan, noteCount, savedCount, avgGiven }: LibraryCardProps) {
    const P = PLANS[plan];
    const since = memberSince(joinedAt);
    const initial = name.trim().charAt(0).toUpperCase() || "?";

    return (
        <article
            data-lib-card=""
            className="relative flex min-w-0 flex-[1.7_1_520px] flex-col rounded-[4px] border-[1.5px] border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]"
        >
            <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-ink px-[clamp(18px,2.6vw,28px)] py-3 text-eyebrow font-medium uppercase tracking-[.14em]">
                <span className="whitespace-nowrap text-primary">Wasfa library card</span>
                {since && <span className="whitespace-nowrap text-ink-muted">Member since {since}</span>}
            </div>

            <div
                className="grid flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-[clamp(16px,2.4vw,28px)] px-[clamp(18px,2.6vw,28px)] py-[clamp(20px,3vw,36px)]"
                style={{ backgroundImage: RULED }}
            >
                <div
                    aria-hidden
                    className="flex aspect-square w-[clamp(84px,9vw,112px)] items-center justify-center border-[1.5px] border-ink bg-mustard font-display text-[clamp(44px,5vw,60px)] leading-none"
                >
                    {initial}
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                    <h1 className="m-0 font-display text-[clamp(40px,4.8vw,64px)] font-normal leading-[.95] tracking-[-.02em] [overflow-wrap:anywhere]">
                        {name}
                    </h1>
                    <span className="text-base text-ink-muted [overflow-wrap:anywhere]">{email}</span>
                </div>
            </div>

            <div className="grid grid-cols-[repeat(3,auto)_minmax(0,1fr)] border-t-[1.5px] border-ink">
                <Stat value={noteCount} label={noteCount === 1 ? "note" : "notes"} />
                <Stat value={savedCount} label="saved" />
                <Stat value={`★ ${avgGiven === null ? "—" : avgGiven.toFixed(1)}`} label="avg given" accent last />
            </div>

            <div
                data-stamp=""
                role="img"
                aria-label={`${P.label} member`}
                className="pointer-events-none absolute bottom-[clamp(20px,3vw,34px)] right-[clamp(16px,3vw,40px)] flex flex-col items-center rounded-[6px] border-[3px] border-[var(--stamp)] bg-paper/60 px-3.5 pb-1 pt-1.5 text-[var(--stamp)] shadow-[inset_0_0_0_2px_var(--color-paper),inset_0_0_0_3.5px_var(--stamp)] max-sm:hidden"
                style={{ "--stamp": P.stamp, transform: "rotate(-9deg)" } as CSSProperties}
            >
                <span className="font-display text-[clamp(30px,3.4vw,40px)] uppercase leading-none tracking-[.06em]">{P.label}</span>
                <span className="text-[9px] font-semibold uppercase tracking-[.22em]">member</span>
            </div>
        </article>
    );
}
