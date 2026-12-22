import { MessageQuota } from "../types";
import { LOW_MESSAGES, messagesLine } from "../utils/quota";

/** "14 of 20 messages left today" under the composer; amber when few are left; nothing for admins (FD-030). */
export default function QuotaMeter({ quota }: { quota?: MessageQuota }) {
    const line = quota && messagesLine(quota);
    if (!quota || !line) return null;
    const low = quota.remaining !== null && quota.remaining <= LOW_MESSAGES;
    return (
        <span aria-live="polite" className={low ? "text-amber" : "text-ink-subtle"}>
            {line}
        </span>
    );
}
