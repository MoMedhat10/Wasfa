import { Link } from "react-router-dom";
import { PLANS } from "@/features/profile/constants";

/** A sticky note on the box once every slot is taken; Basic users are pointed to Pro. */
export default function FullNote({ basic }: { basic: boolean }) {
    return (
        <div className="flex max-w-full -rotate-[.6deg] flex-wrap items-baseline gap-x-3.5 gap-y-1.5 self-start bg-note-lemon px-[18px] py-3.5 shadow-note">
            <span className="font-display text-[22px] leading-[1.1]">Your box is full.</span>
            <span className="text-[15px] text-[#4a3f37]">
                {basic ? `Remove one to save something new, or get ${PLANS.PRO.capacity} slots on Pro.` : "Remove one to save something new."}
            </span>
            {basic && (
                <Link to="/plans" className="text-[15px] font-medium text-primary hover:text-primary-hover">
                    Go Pro →
                </Link>
            )}
        </div>
    );
}
