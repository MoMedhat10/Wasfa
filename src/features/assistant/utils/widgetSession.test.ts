import { describe, expect, it } from "vitest";
import { readWidgetSession, writeWidgetSession } from "./widgetSession";

/** An in-memory Storage, so this runs on Node. */
function memoryStorage(): Storage {
    const data = new Map<string, string>();
    return {
        get length() {
            return data.size;
        },
        clear: () => data.clear(),
        getItem: (k) => data.get(k) ?? null,
        key: (i) => [...data.keys()][i] ?? null,
        removeItem: (k) => void data.delete(k),
        setItem: (k, v) => void data.set(k, String(v)),
    };
}

describe("widgetSession", () => {
    it("reads back what it wrote", () => {
        const storage = memoryStorage();
        writeWidgetSession("u1", "6650aa", storage);
        expect(readWidgetSession("u1", storage)).toBe("6650aa");
    });

    it("keeps each user's conversation apart", () => {
        const storage = memoryStorage();
        writeWidgetSession("u1", "a1", storage);
        writeWidgetSession("u2", "b2", storage);
        expect(readWidgetSession("u1", storage)).toBe("a1");
        expect(readWidgetSession("u2", storage)).toBe("b2");
    });

    it("null removes it", () => {
        const storage = memoryStorage();
        writeWidgetSession("u1", "a1", storage);
        writeWidgetSession("u1", null, storage);
        expect(readWidgetSession("u1", storage)).toBeNull();
        expect(storage.length).toBe(0);
    });

    it("returns null for a missing or malformed value", () => {
        const storage = memoryStorage();
        expect(readWidgetSession("u1", storage)).toBeNull();
        storage.setItem("wasfa:assistant-widget:u1", "../admin");
        expect(readWidgetSession("u1", storage)).toBeNull();
    });

    it("survives a storage that throws", () => {
        const broken = {
            getItem: () => {
                throw new Error("denied");
            },
            setItem: () => {
                throw new Error("denied");
            },
            removeItem: () => {
                throw new Error("denied");
            },
        } as unknown as Storage;
        expect(readWidgetSession("u1", broken)).toBeNull();
        expect(() => writeWidgetSession("u1", "a1", broken)).not.toThrow();
    });
});
