import { useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { MENU, MENU_ITEM, MENU_ITEM_DANGER, MenuIcon } from "@/common/components/menu/menuStyles";
import useIsSessionBusy from "../hooks/useIsSessionBusy";
import useSessionActions from "../hooks/useSessionActions";
import { SessionView } from "../types";
import DeleteConfirm from "./DeleteConfirm";
import RenameField from "./RenameField";

type Mode = "view" | "rename" | "confirm-delete";

interface Props {
    session: SessionView;
    /** The conversation open on the page. */
    active: boolean;
    /** Following the link (the mobile drawer closes). */
    onPick?: () => void;
    /** Told after a successful delete, for the list's announcement. */
    onDeleted?: () => void;
}

/** One conversation in the list: a link and a ⋯ menu with Rename and Delete (FD-036 – FD-038). */
export default function SessionItem({ session, active, onPick, onDeleted }: Props) {
    const [mode, setMode] = useState<Mode>("view");
    const [deleting, setDeleting] = useState(false);
    const linkRef = useRef<HTMLAnchorElement>(null);
    const busy = useIsSessionBusy(session.id);
    const { rename, remove } = useSessionActions();
    const navigate = useNavigate();

    /** Back to the link, then focus it if the user finished with the keyboard. */
    const backToView = (returnFocus: boolean) => {
        setMode("view");
        if (returnFocus) requestAnimationFrame(() => linkRef.current?.focus());
    };

    const confirmDelete = () => {
        setDeleting(true);
        remove(session.id, {
            onDone: () => {
                onDeleted?.();
                if (active) navigate("/assistant", { replace: true });
            },
            onError: () => {
                setDeleting(false);
                backToView(true);
            },
        });
    };

    if (mode === "rename") {
        return <RenameField title={session.title} onSave={(title) => rename(session.id, title)} onDone={backToView} />;
    }
    if (mode === "confirm-delete") {
        return <DeleteConfirm onDelete={confirmDelete} onKeep={() => backToView(true)} deleting={deleting} />;
    }

    return (
        <div className="group relative flex items-center">
            <NavLink
                ref={linkRef}
                to={`/assistant/${session.id}`}
                onClick={onPick}
                data-session-link=""
                dir="auto"
                className={({ isActive }) =>
                    `block min-w-0 flex-1 truncate rounded-[10px] py-2 pe-9 ps-3 text-sm outline-none transition-colors focus-visible:shadow-focus ${
                        isActive ? "bg-surface-muted text-primary" : "text-ink-muted hover:bg-surface-muted/60 hover:text-ink"
                    }`
                }
            >
                {session.title}
            </NavLink>
            <Dropdown placement="bottom-end" classNames={MENU}>
                <DropdownTrigger>
                    <button
                        type="button"
                        aria-label={`Options for ${session.title}`}
                        className="absolute end-1 grid size-7 cursor-pointer place-items-center rounded-[8px] text-ink-muted opacity-0 outline-none transition-opacity hover:bg-ink/10 hover:text-ink focus-visible:opacity-100 focus-visible:shadow-focus group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 [@media(hover:none)]:opacity-100"
                    >
                        <MoreHorizontal size={16} aria-hidden />
                    </button>
                </DropdownTrigger>
                <DropdownMenu
                    aria-label={`Options for ${session.title}`}
                    disabledKeys={busy ? ["delete"] : []}
                    onAction={(key) => setMode(key === "rename" ? "rename" : "confirm-delete")}
                >
                    <DropdownItem key="rename" classNames={MENU_ITEM} startContent={<MenuIcon icon={Pencil} />}>
                        Rename
                    </DropdownItem>
                    <DropdownItem
                        key="delete"
                        color="danger"
                        classNames={MENU_ITEM_DANGER}
                        description={busy ? "Wait for the reply" : undefined}
                        startContent={<MenuIcon icon={Trash2} danger />}
                    >
                        Delete
                    </DropdownItem>
                </DropdownMenu>
            </Dropdown>
        </div>
    );
}
