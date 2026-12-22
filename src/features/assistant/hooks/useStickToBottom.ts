import { RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import useReducedMotion from "@/common/hooks/useReducedMotion";

/** How close to the bottom still counts as "reading the latest message". */
const NEAR_BOTTOM_PX = 80;

/**
 * Keeps a scrolling thread at its newest message (step 3).
 * - The first time there's content, it jumps to the bottom without animation.
 * - When `contentKey` changes, it follows only if the user was already near the bottom,
 *   so reading older messages isn't interrupted.
 * - `scrollToBottom()` is for the user's own actions (sending), which always follow.
 */
export default function useStickToBottom(ref: RefObject<HTMLElement>, { contentKey, ready }: { contentKey: string; ready: boolean }) {
    const reduced = useReducedMotion();
    const nearBottom = useRef(true);
    const jumped = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const onScroll = () => {
            nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM_PX;
        };
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => el.removeEventListener("scroll", onScroll);
    }, [ref]);

    const scrollToBottom = useCallback(
        (smooth = !reduced) => {
            const el = ref.current;
            if (!el) return;
            el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
            nearBottom.current = true;
        },
        [ref, reduced],
    );

    useLayoutEffect(() => {
        if (!ready) return;
        if (!jumped.current) {
            jumped.current = true;
            scrollToBottom(false);
        } else if (nearBottom.current) {
            scrollToBottom();
        }
    }, [contentKey, ready, scrollToBottom]);

    return { scrollToBottom };
}
