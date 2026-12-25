import { addToast } from "@/common/lib/toast";

interface ShareButtonProps {
    title: string;
    text: string;
}

/**
 * Shares the page as the cook sees it (a scaled ?serves= included): the phone's share sheet
 * where there is one, otherwise the link goes on the clipboard.
 */
export default function ShareButton({ title, text }: ShareButtonProps) {
    const share = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
            } catch {
                // Closing the share sheet rejects too; nothing to tell the cook.
            }
            return;
        }
        try {
            await navigator.clipboard.writeText(url);
            addToast({ title: "Link copied", description: "Paste it anywhere to share this recipe.", color: "success" });
        } catch {
            addToast({ title: "Couldn’t copy the link", description: url, color: "danger" });
        }
    };

    return (
        <button
            type="button"
            data-magnet=""
            onClick={share}
            className="cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-4 py-[9px] text-sm text-ink transition-colors hover:bg-ink hover:text-canvas"
        >
            Share
        </button>
    );
}
