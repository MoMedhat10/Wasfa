import { forwardRef } from "react";
import { Loader2, Sparkles, X } from "lucide-react";

interface Props {
    open: boolean;
    /** The panel's code is downloading (first open only, FD-043). */
    loading: boolean;
    onClick: () => void;
    /** The panel's id, while it's open. */
    controls?: string;
}

/** The round assistant button at the bottom-right (FD-043). Above the Header (z-30), below the ad popup and HeroUI overlays (z-50). */
// Pure, so a build with the switch off can drop it (FD-051).
const LauncherButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, Props>(function LauncherButton({ open, loading, onClick, controls }, ref) {
    return (
        <button
            ref={ref}
            type="button"
            onClick={onClick}
            aria-label={open ? "Close the assistant" : "Open the assistant"}
            aria-expanded={open}
            aria-controls={controls}
            aria-busy={loading || undefined}
            className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] end-4 z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-ink text-canvas shadow-[0_8px_24px_rgba(50,42,37,.25)] outline-none transition-colors hover:bg-primary focus-visible:shadow-focus print:hidden"
        >
            {loading ? (
                <Loader2 size={22} aria-hidden className="animate-spin motion-reduce:animate-none" />
            ) : open ? (
                <X size={22} aria-hidden />
            ) : (
                <Sparkles size={22} aria-hidden />
            )}
        </button>
    );
});

export default LauncherButton;
