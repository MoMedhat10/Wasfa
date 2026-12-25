import { Link } from "react-router-dom";
import { TOAST_ACTION, ToastCard } from "@/common/lib/toast";

export interface ToastMessage {
    text: string;
    action?: { label: string; to: string };
}

/** The Plans page's messages; empty (but still announced) when there's nothing to say. */
export default function PlansToast({ toast }: { toast: ToastMessage | null }) {
    return (
        <ToastCard
            text={toast && toast.text}
            action={
                toast?.action && (
                    <Link to={toast.action.to} className={TOAST_ACTION}>
                        {toast.action.label}
                    </Link>
                )
            }
        />
    );
}
