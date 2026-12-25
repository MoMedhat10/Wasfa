import { useNavigate } from "react-router-dom";
import { Dropdown, DropdownItem, DropdownMenu, DropdownSection, DropdownTrigger } from "@heroui/react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { MENU, MENU_ITEM, MENU_ITEM_DANGER, MENU_SECTION, MenuIcon } from "../menu/menuStyles";
import { HEADER_FOCUS, NavEntry } from "./NavigationItems";

interface Props {
    /** Undefined until the user has loaded. */
    username?: string;
    account: NavEntry[];
    logout: () => void;
    loggingOut: boolean;
}

/** The signed-in user's menu at the end of the site header (desktop; the mobile menu lists the same entries). */
export default function AccountDropdown({ username, account, logout, loggingOut }: Props) {
    const navigate = useNavigate();
    const initial = username?.trim().charAt(0).toUpperCase();

    return (
        <Dropdown placement="bottom-end" offset={20} classNames={MENU}>
            <DropdownTrigger>
                <button
                    type="button"
                    aria-label="Account"
                    className={`group flex cursor-pointer items-center gap-1.5 rounded-pill p-1 pr-2 text-ink transition-colors hover:bg-ink/8 aria-expanded:bg-ink/8 ${HEADER_FOCUS}`}
                >
                    <span aria-hidden className="grid size-8 place-items-center rounded-full bg-ink text-sm font-medium text-canvas">
                        {initial || <UserRound size={17} />}
                    </span>
                    <ChevronDown size={15} aria-hidden className="transition-transform group-aria-expanded:rotate-180" />
                </button>
            </DropdownTrigger>
            {/* react-aria names the menu after its trigger ("Account"); aria-label is the fallback HeroUI asks for. */}
            <DropdownMenu
                aria-label="Account"
                disabledKeys={loggingOut ? ["logout"] : []}
                onAction={(key) => {
                    if (key === "logout") logout();
                    else navigate(String(key));
                }}
            >
                <DropdownSection key="account" title={username || "Account"} classNames={{ ...MENU_SECTION, heading: `${MENU_SECTION.heading} max-w-[200px] truncate` }}>
                    {[
                        ...account.map((entry) => (
                            <DropdownItem key={entry.path} classNames={MENU_ITEM} startContent={<MenuIcon icon={entry.icon} />}>
                                {entry.name}
                            </DropdownItem>
                        )),
                        <DropdownItem key="logout" color="danger" classNames={MENU_ITEM_DANGER} startContent={<MenuIcon icon={LogOut} danger />}>
                            {loggingOut ? "Signing out…" : "Log out"}
                        </DropdownItem>,
                    ]}
                </DropdownSection>
            </DropdownMenu>
        </Dropdown>
    );
}
