import { HeartOff } from "lucide-react";
import { TOAST_ACTION, ToastCard } from "@/common/lib/toast";

interface UndoToastProps {
    /** Name of the recipe just removed; the toast is hidden when null. */
    name: string | null;
    onUndo: () => void;
}

export default function UndoToast({ name, onUndo }: UndoToastProps) {
    return (
        <ToastCard
            icon={HeartOff}
            text={name && <>Removed {name}</>}
            action={
                <button type="button" onClick={onUndo} className={TOAST_ACTION}>
                    Undo
                </button>
            }
        />
    );
}
