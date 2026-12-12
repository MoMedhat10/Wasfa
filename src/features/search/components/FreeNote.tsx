import { Link } from "react-router-dom";

/** A sticky note for anyone whose plan doesn't open members' recipes that match their list. */
export default function FreeNote({ count }: { count: number }) {
    return (
        <div
            className="flex max-w-full flex-wrap items-baseline gap-x-3.5 gap-y-1.5 self-start bg-[#f6e3a8] px-[18px] py-3.5 shadow-note"
            style={{ transform: "rotate(-0.6deg)" }}
        >
            <span className="font-display text-[21px] leading-[1.1]">
                {count} members’ recipe{count === 1 ? " uses" : "s use"} your list too.
            </span>
            <span className="text-[15px] text-[#4a3f37]">They’re marked below.</span>
            <Link to="/plans" className="whitespace-nowrap text-[15px] font-medium">See plans →</Link>
        </div>
    );
}
