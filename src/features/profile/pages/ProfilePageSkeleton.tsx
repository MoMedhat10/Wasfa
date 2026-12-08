import { CONTAINER, TableclothBand, pageBackground } from "../components/Backdrops";

const bar = "rounded bg-surface-muted";

/** Placeholder shapes in the profile layout while the user loads. */
export default function ProfilePageSkeleton() {
    return (
        <main aria-busy aria-label="Loading your profile" className="animate-pulse pb-[clamp(56px,7vw,96px)]" style={pageBackground}>
            <TableclothBand>
                <div className="flex flex-wrap items-stretch gap-[clamp(28px,3.6vw,48px)]">
                    <div className="flex min-w-0 flex-[1.7_1_520px] flex-col rounded-[4px] border-[1.5px] border-line-strong bg-paper">
                        <div className="flex justify-between border-b-[1.5px] border-line-strong px-7 py-3.5">
                            <span className={`h-3 w-36 ${bar}`} />
                            <span className={`h-3 w-32 ${bar}`} />
                        </div>
                        <div className="flex flex-1 items-center gap-7 px-7 py-9">
                            <span className={`aspect-square w-[clamp(84px,9vw,112px)] ${bar}`} />
                            <div className="flex flex-1 flex-col gap-3">
                                <span className={`h-12 w-2/3 ${bar}`} />
                                <span className={`h-4 w-1/2 ${bar}`} />
                            </div>
                        </div>
                        <div className="flex gap-8 border-t-[1.5px] border-line-strong px-7 py-4">
                            {[0, 1, 2].map((i) => <span key={i} className={`h-9 w-16 ${bar}`} />)}
                        </div>
                    </div>
                    <div className="flex min-h-[280px] min-w-0 flex-[1_1_300px] flex-col gap-4 rounded-[4px] border-[1.5px] border-line-strong p-7">
                        <span className={`h-3 w-20 ${bar}`} />
                        <span className={`h-11 w-28 ${bar}`} />
                        {[0, 1, 2].map((i) => <span key={i} className={`h-4 w-3/4 ${bar}`} />)}
                        <span className={`mt-auto h-12 w-40 rounded-pill bg-surface-muted`} />
                    </div>
                </div>
            </TableclothBand>
            <div className={`flex flex-col gap-8 ${CONTAINER}`}>
                <span className={`h-12 w-72 max-w-full ${bar}`} />
                <span className="mt-[30px] min-h-[clamp(260px,26vw,320px)] rounded-[6px] bg-surface-muted" />
            </div>
        </main>
    );
}
