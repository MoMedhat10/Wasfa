import { GRID } from "./ResultGroup";

/** Placeholder shelf while the first results load. */
export default function SearchSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading recipes" className="flex flex-col gap-[22px]">
            <span className="h-[34px] w-[min(100%,260px)] rounded-[3px] border-b-[1.5px] border-[#e0d4c4] bg-[#efe6da] motion-safe:animate-pulse" />
            <div className={GRID}>
                {Array.from({ length: 6 }, (_, i) => (
                    <div
                        key={i}
                        className="aspect-[4/4.3] rounded-[4px] border-[1.5px] border-dashed border-[#d9cbb9] bg-[#f3ece2] motion-safe:animate-pulse"
                        style={{ animationDelay: `${i * 60}ms` }}
                    />
                ))}
            </div>
        </div>
    );
}
