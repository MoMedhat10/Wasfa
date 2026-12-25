import { useNavigate } from "react-router-dom";
import { Dropdown, DropdownItem, DropdownMenu, DropdownSection, DropdownTrigger } from "@heroui/react";
import { CircleUserRound, LogOut, UserRound } from "lucide-react";
import { NavEntry, useNavItems } from "@/common/components/Header/NavigationItems";
import { MENU, MENU_ITEM, MENU_ITEM_DANGER, MENU_SECTION, MenuIcon } from "@/common/components/menu/menuStyles";

const item = (entry: NavEntry) => (
    <DropdownItem key={entry.name} classNames={MENU_ITEM} startContent={<MenuIcon icon={entry.icon} />}>
        {entry.name}
    </DropdownItem>
);

/**
 * The rest of Wasfa, from the assistant's header (FD-055). Same entries and rules as the site header's (`useNavItems`),
 * minus the assistant itself.
 */
export default function AccountMenu() {
    const { main, account, cta, isLoggedIn, logout, loggingOut } = useNavItems();
    const navigate = useNavigate();
    const site = main.filter((entry) => entry.path !== "/assistant");
    const people = cta ? [...account, cta] : account;
    const paths = new Map([...site, ...people].map((entry) => [entry.name, entry.path]));

    // Log out ends the Account section: an untitled section of its own breaks the menu's ARIA structure (step 10's axe run).
    const accountItems = people.map(item);
    if (isLoggedIn) {
        accountItems.push(
            <DropdownItem key="logout" color="danger" classNames={MENU_ITEM_DANGER} startContent={<MenuIcon icon={LogOut} danger />}>
                {loggingOut ? "Signing out…" : "Log out"}
            </DropdownItem>,
        );
    }

    return (
        <Dropdown placement="bottom-end" classNames={MENU}>
            <DropdownTrigger>
                <button
                    type="button"
                    aria-label="Menu"
                    className="grid size-9 flex-none cursor-pointer place-items-center rounded-full border border-line text-ink outline-none transition-colors hover:bg-surface-muted focus-visible:shadow-focus"
                >
                    {isLoggedIn ? <UserRound size={18} aria-hidden /> : <CircleUserRound size={18} aria-hidden />}
                </button>
            </DropdownTrigger>
            {/* react-aria names the menu after its trigger ("Menu"); aria-label is the fallback HeroUI asks for. */}
            <DropdownMenu
                aria-label="Wasfa"
                disabledKeys={loggingOut ? ["logout"] : []}
                onAction={(key) => {
                    if (key === "logout") logout();
                    else {
                        const path = paths.get(String(key));
                        if (path) navigate(path);
                    }
                }}
            >
                <DropdownSection key="site" title="Wasfa" showDivider classNames={MENU_SECTION}>
                    {site.map(item)}
                </DropdownSection>
                <DropdownSection key="account" title="Account" classNames={MENU_SECTION}>
                    {accountItems}
                </DropdownSection>
            </DropdownMenu>
        </Dropdown>
    );
}
