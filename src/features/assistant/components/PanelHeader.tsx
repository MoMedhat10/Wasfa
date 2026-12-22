import { ReactNode } from "react";
import { Tooltip } from "@heroui/react";
import { Maximize2, Plus, X } from "lucide-react";

interface Props {
    title: string;
    /** Left out for guests. */
    onNewChat?: () => void;
    onOpenFullPage: () => void;
    onClose: () => void;
}

const ICON_BUTTON =
    "grid size-8 flex-none cursor-pointer place-items-center rounded-full text-ink-muted outline-none transition-colors hover:bg-surface-muted hover:text-ink focus-visible:shadow-focus";

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
    return (
        <Tooltip content={label} placement="bottom" delay={400} closeDelay={0}>
            <button type="button" aria-label={label} onClick={onClick} className={ICON_BUTTON}>
                {children}
            </button>
        </Tooltip>
    );
}

/** The widget's top row: the conversation's title, New chat, Open full page and Close (FD-043). */
export default function PanelHeader({ title, onNewChat, onOpenFullPage, onClose }: Props) {
    return (
        <div className="flex flex-none items-center gap-1 border-b border-line py-2 pe-2 ps-4 pt-[max(8px,env(safe-area-inset-top))] sm:pt-2">
            <h2 dir="auto" className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                {title}
            </h2>
            {onNewChat && (
                <IconButton label="New chat" onClick={onNewChat}>
                    <Plus size={17} aria-hidden />
                </IconButton>
            )}
            <IconButton label="Open full page" onClick={onOpenFullPage}>
                <Maximize2 size={15} aria-hidden />
            </IconButton>
            <IconButton label="Close" onClick={onClose}>
                <X size={17} aria-hidden />
            </IconButton>
        </div>
    );
}
