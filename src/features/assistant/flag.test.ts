import { afterEach, describe, expect, it, vi } from "vitest";

/** Re-imports flag.ts so it reads the env value stubbed for this test. */
async function enabledWith(value: string | undefined) {
    vi.stubEnv("VITE_ASSISTANT_ENABLED", value);
    vi.resetModules();
    return (await import("./flag")).assistantEnabled;
}

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("assistantEnabled", () => {
    it('is on only for exactly "true"', async () => {
        expect(await enabledWith("true")).toBe(true);
    });

    it.each(["false", "TRUE", "1", ""])("is off for %j", async (value) => {
        expect(await enabledWith(value)).toBe(false);
    });

    it("is off when the variable isn't set", async () => {
        expect(await enabledWith(undefined)).toBe(false);
    });
});
