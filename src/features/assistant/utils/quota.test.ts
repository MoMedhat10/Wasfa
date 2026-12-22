import { describe, expect, it } from "vitest";
import { MessageQuota } from "../types";
import { agentOffer, messagesLine, resetTime } from "./quota";

const quota = (over: Partial<MessageQuota> = {}): MessageQuota => ({
    plan: "FREE",
    limit: 20,
    used: 6,
    remaining: 14,
    resetAt: "2026-12-21T22:00:00.000Z",
    ...over,
});

describe("messagesLine", () => {
    it("counts what's left", () => {
        expect(messagesLine(quota())).toBe("14 of 20 messages left today");
    });

    it("says message, not messages, for the last one", () => {
        expect(messagesLine(quota({ used: 19, remaining: 1 }))).toBe("1 of 20 message left today");
    });

    it("gives the reset time once none are left", () => {
        const q = quota({ used: 20, remaining: 0 });
        expect(messagesLine(q)).toBe(`No messages left today · more at ${resetTime(q)}`);
    });

    it("hides the meter for admins", () => {
        expect(messagesLine(quota({ plan: "ADMIN", limit: null, remaining: null }))).toBeNull();
    });
});

describe("agentOffer", () => {
    it("sends Free users to the upgrade page with both plans' numbers", () => {
        const q = quota({ remaining: 0 });
        const offer = agentOffer(q);
        expect(offer.body).toBe(`Basic gives you 100 a day, Pro 300. Your messages come back at ${resetTime(q)}.`);
        expect(offer.cta).toEqual({ to: "/upgrade?reason=assistant", label: "See plans" });
    });

    it("offers Pro to Basic users", () => {
        const q = quota({ plan: "BASIC", limit: 100, remaining: 0 });
        const offer = agentOffer(q);
        expect(offer.body).toBe(`Pro gives you 300 a day. Your messages come back at ${resetTime(q)}.`);
        expect(offer.cta).toEqual({ to: "/upgrade?reason=assistant", label: "Go Pro" });
    });

    it("gives Pro users only the reset time", () => {
        const q = quota({ plan: "PRO", limit: 300, remaining: 0 });
        expect(agentOffer(q)).toEqual({ body: `Your messages come back at ${resetTime(q)}.` });
    });
});
