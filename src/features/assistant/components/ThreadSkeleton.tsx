// Its own file, with no Markdown import, so the lazy-loading fallback stays out of the assistant chunk (FD-023).

/** Three placeholder bubbles while a conversation loads. */
export default function ThreadSkeleton() {
    const widths = ["w-2/3", "w-1/2", "w-3/4"];
    return (
        <div role="status" aria-label="Loading the conversation" className="flex flex-col gap-4">
            {widths.map((width, i) => (
                <div key={width} className={`flex ${i % 2 ? "justify-end" : "justify-start"}`}>
                    <span
                        className={`h-12 ${width} animate-pulse rounded-card bg-ink/10 motion-reduce:animate-none`}
                    />
                </div>
            ))}
        </div>
    );
}
