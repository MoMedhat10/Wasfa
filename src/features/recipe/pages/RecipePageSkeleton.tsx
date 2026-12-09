const bar = "animate-pulse rounded bg-track";

/** Placeholder in the shape of the recipe card and notes rail. */
export default function RecipePageSkeleton() {
    return (
        <main aria-busy="true" aria-label="Loading recipe" className="mx-auto flex max-w-[1240px] flex-col gap-[clamp(18px,2.4vw,28px)] px-[clamp(16px,4vw,56px)] pb-[clamp(56px,7vw,96px)] pt-[clamp(12px,2vw,24px)]">
            <div className="flex justify-end gap-2">
                <div className={`${bar} h-10 w-24 rounded-pill`} />
                <div className={`${bar} h-10 w-28 rounded-pill`} />
            </div>

            <div className="flex flex-wrap items-start gap-[clamp(28px,3.6vw,48px)]">
                <div className="flex min-w-0 flex-[1_1_600px] flex-col overflow-hidden rounded-[4px] border-[1.5px] border-ink/20 bg-paper">
                    <div className="grid grid-cols-1 border-b-[1.5px] border-ink/10 sm:grid-cols-[minmax(0,1fr)_minmax(160px,34%)]">
                        <div className="flex flex-col gap-4 p-[clamp(20px,3vw,36px)]">
                            <div className={`${bar} h-3 w-20`} />
                            <div className={`${bar} h-14 w-3/4`} />
                            <div className={`${bar} h-4 w-40`} />
                            <div className={`${bar} h-4 w-full max-w-md`} />
                            <div className={`${bar} h-4 w-2/3 max-w-sm`} />
                        </div>
                        <div className="min-h-[240px] animate-pulse bg-wheat/60" />
                    </div>
                    <div className="flex flex-wrap">
                        <div className="flex flex-[1_1_220px] flex-col gap-4 p-[clamp(20px,2.6vw,32px)]">
                            <div className={`${bar} h-6 w-32`} />
                            {Array.from({ length: 7 }).map((_, i) => (
                                <div key={i} className={`${bar} h-4 w-4/5`} />
                            ))}
                        </div>
                        <div className="flex flex-[2.2_1_340px] flex-col gap-5 border-l-[1.5px] border-dashed border-line p-[clamp(20px,2.6vw,32px)]">
                            <div className={`${bar} h-6 w-28`} />
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex gap-3">
                                    <div className={`${bar} size-[34px] shrink-0 rounded-full`} />
                                    <div className={`${bar} h-4 flex-1`} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex flex-[1_1_280px] flex-col gap-4 max-lg:basis-full">
                    <div className={`${bar} h-8 w-44`} />
                    <div className={`${bar} h-12 w-full rounded-control`} />
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
                        {["-rotate-1", "rotate-1", "-rotate-1"].map((tilt, i) => (
                            <div key={i} className={`${bar} h-28 w-full rounded-none ${tilt}`} />
                        ))}
                    </div>
                </div>
            </div>
        </main>
    );
}
