interface RecipeErrorProps {
    message?: string;
    onRetry?: () => void;
}

export default function RecipeError({
    message = "Something went wrong while loading this recipe.",
    onRetry,
}: RecipeErrorProps) {
    return (
        <main className="flex min-h-[70vh] items-center justify-center px-6 py-20">
            <div role="alert" className="flex max-w-md flex-col items-center gap-4 rounded-[4px] border-[1.5px] border-ink bg-paper px-8 py-10 text-center shadow-[6px_6px_0_var(--color-ink)]">
                <span className="text-eyebrow font-medium uppercase tracking-[.14em] text-danger">Recipe didn’t load</span>
                <h1 className="m-0 font-display text-[clamp(30px,4vw,40px)] font-normal leading-[1.05]">This card got lost in the kitchen.</h1>
                <p className="m-0 text-body text-ink-muted">{message}</p>
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="mt-2 flex cursor-pointer items-center gap-2 rounded-pill border-0 bg-ink px-5 py-[11px] text-sm text-canvas transition-colors hover:bg-primary"
                    >
                        <span aria-hidden>↻</span> Try again
                    </button>
                )}
            </div>
        </main>
    );
}
