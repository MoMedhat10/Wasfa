import { rowOut } from "@/features/search/hooks/useSearchMotion";
import { ShoppingItem } from "../types";

interface ListItemProps {
    item: ShoppingItem;
    /** Other recipes it's also for. */
    also?: string[];
    onToggle: (checked: boolean) => void;
    onRemove: () => void;
    reduced: boolean;
}

/** A pen stroke that draws across the line when it's ticked; one per wrapped line. */
const STRIKE = "linear-gradient(var(--color-primary), var(--color-primary))";

/** One line on a note: tick it off at the shop, or take it off. */
export default function ListItem({ item, also = [], onToggle, onRemove, reduced }: ListItemProps) {
    const { checked } = item;
    return (
        <li data-item="" className="group/item flex items-start gap-1.5 py-[5px]">
            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onToggle(e.target.checked)}
                    className="peer sr-only"
                />
                <span
                    aria-hidden
                    className={`mt-[3px] flex size-[18px] flex-none items-center justify-center rounded-[4px] border-[1.5px] text-[11px] font-bold text-paper transition-colors peer-focus-visible:shadow-focus ${checked ? "border-sage bg-sage" : "border-ink bg-white/40"}`}
                >
                    {checked ? "✓" : ""}
                </span>
                <span className="flex min-w-0 flex-col">
                    <span className={`text-[17px] leading-snug transition-colors ${checked ? "text-ink-subtle" : "text-ink"}`}>
                        <span
                            className="bg-no-repeat transition-[background-size] duration-300 ease-out [box-decoration-break:clone] motion-reduce:transition-none"
                            style={{ backgroundImage: STRIKE, backgroundPosition: "0 60%", backgroundSize: `${checked ? 100 : 0}% 1.5px` }}
                        >
                            {item.quantity && <b className={`font-medium ${checked ? "" : "text-primary"}`}>{item.quantity} </b>}
                            {item.name}
                        </span>
                    </span>
                    {also.length > 0 && <span className="truncate text-[11px] text-ink-muted">also {also.join(", ")}</span>}
                </span>
            </label>
            <button
                type="button"
                aria-label={`Remove ${item.name}`}
                title="Remove"
                onClick={(e) => rowOut(e.currentTarget.closest("[data-item]"), reduced, onRemove)}
                className="-mr-1.5 -mt-0.5 size-8 flex-none cursor-pointer rounded-full border-[1.5px] border-transparent bg-transparent p-0 text-[13px] leading-none text-ink-subtle opacity-30 outline-none transition hover:border-ink hover:text-primary focus-visible:opacity-100 focus-visible:shadow-focus group-hover/item:opacity-100 [@media(hover:none)]:opacity-70"
            >
                ✕
            </button>
        </li>
    );
}
