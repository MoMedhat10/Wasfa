/** The box couldn't be fetched; the saved recipes themselves are untouched. */
export default function FavoritesError({ onRetry }: { onRetry: () => void }) {
    return (
        <section
            role="alert"
            className="flex flex-col items-center gap-3.5 rounded-[4px] border-[1.5px] border-dashed border-[#c9b9a6] px-[clamp(18px,4vw,48px)] py-[clamp(28px,5vw,56px)] text-center"
        >
            <h2 className="m-0 font-display text-[clamp(28px,3vw,38px)] font-normal leading-[1.05]">Couldn’t open your box.</h2>
            <p className="m-0 max-w-[30em] text-base text-ink-muted">Check your connection. Your saved recipes are safe.</p>
            <button
                type="button"
                data-magnet=""
                onClick={onRetry}
                className="cursor-pointer rounded-pill border-[1.5px] border-ink bg-transparent px-[22px] py-3 font-body text-[15px] text-ink outline-none transition-colors hover:bg-ink hover:text-canvas focus-visible:shadow-focus"
            >
                Try again
            </button>
        </section>
    );
}
