import { afterEach, describe, expect, it, vi } from "vitest";

/** plans.ts with the assistant switched on or off (the flag is read once, when the module loads). */
async function loadPlans(enabled: boolean) {
    vi.resetModules();
    vi.doMock("@/features/assistant/flag", () => ({ assistantEnabled: enabled }));
    return import("./plans");
}

afterEach(() => {
    vi.doUnmock("@/features/assistant/flag");
});

describe("planDiff", () => {
    it("lists the assistant's daily messages when switching plans", async () => {
        const { planDiff } = await loadPlans(true);
        expect(planDiff("FREE", "BASIC")).toContainEqual({ label: "Assistant messages", from: "20 / day", to: "100 / day" });
        expect(planDiff("BASIC", "PRO")).toContainEqual({ label: "Assistant messages", from: "100 / day", to: "300 / day" });
    });

    it("leaves the row out while the assistant is switched off", async () => {
        const { planDiff, COMPARE_GROUPS } = await loadPlans(false);
        expect(planDiff("FREE", "BASIC").map((r) => r.label)).not.toContain("Assistant messages");
        expect(COMPARE_GROUPS[0].rows.map((r) => r[0])).not.toContain("Assistant messages");
    });
});
