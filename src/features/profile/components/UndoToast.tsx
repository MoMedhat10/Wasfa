interface UndoToastProps {
    /** Name of the recipe just removed; the toast is hidden when null. */
    name: string | null;
    onUndo: () => void;
}

export default function UndoToast({ name, onUndo }: UndoToastProps) {
    return (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[clamp(16px,3vw,32px)] z-40 flex justify-center px-4">
            {name && (
                <div className="pointer-events-auto flex max-w-full items-center gap-[18px] rounded-pill bg-ink py-2.5 pl-[22px] pr-2.5 text-sm text-canvas shadow-[0_14px_40px_rgba(50,42,37,.28)]">
                    <span className="min-w-0 truncate">Removed {name}</span>
                    <button
                        type="button"
                        onClick={onUndo}
                        className="cursor-pointer rounded-pill border-0 bg-mustard px-4 py-2 font-body text-sm font-medium text-ink outline-none hover:bg-wheat focus-visible:shadow-[0_0_0_3px_var(--color-canvas)]"
                    >
                        Undo
                    </button>
                </div>
            )}
        </div>
    );
}
