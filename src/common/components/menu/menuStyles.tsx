import type { LucideIcon } from "lucide-react";

// Wasfa's dropdown look, as classes: HeroUI builds a menu from its direct DropdownItem children, so they can't be wrapped.
// Radius and shadow are spelled out because tailwind-merge doesn't know our custom names.

/** `<Dropdown classNames={MENU}>` */
export const MENU = {
    // HeroUI dims and shrinks the trigger while the menu is open.
    trigger: "aria-expanded:scale-100 aria-expanded:opacity-100",
    content: "min-w-[212px] rounded-[18px] border border-line bg-paper p-1 shadow-[0_18px_44px_rgba(50,42,37,.16)]",
};

const ROW =
    "gap-3 rounded-[12px] px-2 py-1.5 data-[focus-visible=true]:outline-offset-[-2px] data-[hover=true]:bg-surface-muted/70 data-[selectable=true]:focus:bg-surface-muted/70 focus:bg-surface-muted/70";
const TEXT = { title: "text-sm", description: "text-xs text-ink-muted group-hover:text-ink-muted" };

/** `<DropdownItem classNames={MENU_ITEM}>` */
export const MENU_ITEM = {
    ...TEXT,
    base: `${ROW} text-ink data-[hover=true]:text-ink data-[selectable=true]:focus:text-ink`,
};

/** For log out and delete. */
export const MENU_ITEM_DANGER = {
    ...TEXT,
    base: `${ROW} text-danger data-[hover=true]:text-danger data-[selectable=true]:focus:text-danger`,
};

/** `<DropdownSection classNames={MENU_SECTION}>` */
export const MENU_SECTION = {
    base: "mb-1",
    heading: "block px-2 pb-0.5 pt-1.5 text-[11px] font-medium uppercase tracking-[.12em] text-ink-muted",
    divider: "mx-2 mt-2 w-auto bg-line",
};

/** An item's icon in its tile, which fills in while the row is hovered or focused. */
export function MenuIcon({ icon: Icon, danger = false }: { icon: LucideIcon; danger?: boolean }) {
    return (
        <span
            className={`grid size-7 flex-none place-items-center rounded-[9px] transition-colors group-focus:text-white group-data-[hover=true]:text-white ${
                danger
                    ? "bg-danger/12 text-danger group-focus:bg-danger group-data-[hover=true]:bg-danger"
                    : "bg-surface-muted text-ink group-focus:bg-primary group-data-[hover=true]:bg-primary"
            }`}
        >
            <Icon size={15} aria-hidden />
        </span>
    );
}
