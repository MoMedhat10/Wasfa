import { Link } from "react-router-dom";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader } from "@heroui/react";
import { Plus } from "lucide-react";
import SessionList from "./SessionList";
import { PILL_SOLID } from "./styles";

interface Props {
    id: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    activeId?: string;
}

/**
 * The conversation list on small screens, in a left drawer (FD-041). It closes when a chat is picked or a new one started
 * (and on Esc or a tap outside), but not on every URL change, so deleting the open chat leaves it open.
 */
export default function SessionDrawer({ id, isOpen, onOpenChange, activeId }: Props) {
    return (
        <Drawer isOpen={isOpen} onOpenChange={onOpenChange} placement="left" size="xs" classNames={{ base: "w-[85vw] max-w-[320px] bg-canvas" }}>
            <DrawerContent>
                {(onClose) => (
                    <>
                        <DrawerHeader className="font-display text-[22px] font-normal">Chats</DrawerHeader>
                        <DrawerBody className="px-3 pb-6">
                            {/* HeroUI sets the dialog's and the body's ids itself, so the Chats button's aria-controls points here. */}
                            <div id={id} className="flex min-h-0 flex-1 flex-col gap-4">
                                <Link to="/assistant" onClick={onClose} className={`${PILL_SOLID} self-stretch`}>
                                    <Plus size={16} aria-hidden />
                                    New chat
                                </Link>
                                <SessionList activeId={activeId} onPick={onClose} />
                            </div>
                        </DrawerBody>
                    </>
                )}
            </DrawerContent>
        </Drawer>
    );
}
