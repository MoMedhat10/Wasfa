import { Link, NavLink } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { BookOpen, CreditCard, LogIn, UserPlus, User, Heart, LayoutDashboard, LogOut, ShoppingBasket, Sparkles } from "lucide-react";
import { NavigationItemsProps } from "@/common/interfacess";
import useAuthStore from "@/features/auth/store/auth";
import { useLogout } from "@/common/hooks/useLogout";
import { JwtPayload } from "@/common/types/Jwt";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import { getUserPlan } from "@/features/admin/users/utils";
import { assistantEnabled } from "@/features/assistant/flag";
import type { LucideIcon } from "lucide-react";

/** Focus ring for the header's links and buttons. */
export const HEADER_FOCUS = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export interface NavEntry {
    name: string;
    path: string;
    icon: LucideIcon;
}

export function useNavItems() {
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    const { user } = useFetchUser(decoded?._id!);
    const plan = getUserPlan(user!);
    const [logout, loggingOut] = useLogout();
    const isAdmin = Boolean(decoded?.isAdmin);
    const isLoggedIn = Boolean(accessToken);

    const main: NavEntry[] = [
        // Finding recipes happens on the search page; home is the logo, so nothing is lit up there.
        { name: "Recipes", path: "/search", icon: BookOpen, show: true },
        { name: "Assistant", path: "/assistant", icon: Sparkles, show: assistantEnabled },
        { name: "Plans", path: "/plans", icon: CreditCard, show: !isAdmin },
        { name: "Favorites", path: "/favorites", icon: Heart, show: isLoggedIn && !isAdmin && plan !== "FREE" },
        { name: "List", path: "/shopping-list", icon: ShoppingBasket, show: isLoggedIn && !isAdmin },
    ].filter((i) => i.show);

    const account: NavEntry[] = [
        { name: "Sign in", path: "/login", icon: LogIn, show: !isLoggedIn },
        { name: "Profile", path: "/profile", icon: User, show: isLoggedIn && !isAdmin },
        { name: "Dashboard", path: "/admin", icon: LayoutDashboard, show: isLoggedIn && isAdmin },
    ].filter((i) => i.show);

    const cta: NavEntry | null = isLoggedIn ? null : { name: "Get started", path: "/register", icon: UserPlus };

    return { main, account, cta, isLoggedIn, username: user?.username, logout, loggingOut };
}

export function NavEntryLink({ entry, className, onClick, children, ...rest }: {
    entry: NavEntry;
    className: (isActive: boolean) => string;
    onClick?: () => void;
    children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "onClick" | "children">) {
    // A link to a section of a page: NavLink ignores the hash, so it would light up on every visit to that page.
    if (entry.path.includes("#")) {
        return <Link to={entry.path} className={className(false)} onClick={onClick} {...rest}>{children}</Link>;
    }
    return (
        <NavLink to={entry.path} end={entry.path === "/"} className={({ isActive }) => className(isActive)} onClick={onClick} {...rest}>
            {children}
        </NavLink>
    );
}

export default function NavigationItems({ onItemClick }: NavigationItemsProps) {
    const { main, account, cta, isLoggedIn, logout, loggingOut } = useNavItems();

    const row = (isActive: boolean) =>
        `flex items-center gap-3 rounded-[14px] px-3 py-3 text-[15px] transition-colors ${HEADER_FOCUS} ${isActive ? "bg-mustard font-medium text-ink" : "text-ink hover:bg-ink/8"}`;

    return (
        <nav aria-label="Main" className="flex flex-col">
            {[...main, ...account].map((item) => (
                <NavEntryLink key={item.name} entry={item} className={row} onClick={onItemClick}>
                    <item.icon size={18} aria-hidden />
                    <span>{item.name}</span>
                </NavEntryLink>
            ))}
            {cta && (
                <NavEntryLink
                    entry={cta}
                    onClick={onItemClick}
                    className={() => `mt-2 flex items-center justify-center gap-2 rounded-pill bg-ink px-4 py-3 text-[15px] text-canvas transition-colors hover:bg-primary ${HEADER_FOCUS}`}
                >
                    <cta.icon size={18} aria-hidden />
                    <span>{cta.name}</span>
                </NavEntryLink>
            )}
            {isLoggedIn && (
                <button
                    type="button"
                    disabled={loggingOut}
                    onClick={logout}
                    className={`flex cursor-pointer items-center gap-3 rounded-[14px] px-3 py-3 text-left text-[15px] text-ink-muted transition-colors hover:bg-ink/8 hover:text-danger disabled:opacity-50 ${HEADER_FOCUS}`}
                >
                    <LogOut size={18} aria-hidden />
                    <span>{loggingOut ? "Signing out…" : "Log out"}</span>
                </button>
            )}
        </nav>
    );
}
