const TAB_WIDTHS = ["w-[84px] h-10", "w-24 h-9", "w-20 h-9"];

/** Placeholder tabs and cards while the box loads. */
export default function FavoritesSkeleton() {
    return (
        <section aria-busy="true" aria-label="Loading your recipe box" className="flex flex-col">
            <div className="-mb-[1.5px] flex gap-1 px-3.5 pt-1.5">
                {TAB_WIDTHS.map((w) => (
                    <span key={w} className={`${w} animate-pulse rounded-t-[10px] border-[1.5px] border-b-0 border-[#e0d4c4] bg-[#efe6da]`} />
                ))}
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-[clamp(22px,2.8vw,34px)] rounded-[4px] border-[1.5px] border-[#e0d4c4] bg-paper p-[clamp(18px,3vw,36px)]">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="aspect-[4/4.2] animate-pulse rounded-[4px] border-[1.5px] border-dashed border-[#d9cbb9] bg-[#f3ece2]"
                        style={{ animationDelay: `${i * 80}ms` }}
                    />
                ))}
            </div>
        </section>
    );
}
