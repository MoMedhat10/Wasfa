import { describe, expect, it } from "vitest";
import { readSidebarCollapsed, writeSidebarCollapsed } from "./sidebarPref";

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

describe("sidebarPref", () => {
    it("reads back what it wrote", () => {
        const storage = memoryStorage();
        writeSidebarCollapsed(true, storage);
        expect(readSidebarCollapsed(storage)).toBe(true);
        writeSidebarCollapsed(false, storage);
        expect(readSidebarCollapsed(storage)).toBe(false);
        expect(storage.getItem("wasfa:assistant-sidebar")).toBe("open");
    });

    it("is open when nothing or something unknown is stored", () => {
        const storage = memoryStorage();
        expect(readSidebarCollapsed(storage)).toBe(false);
        storage.setItem("wasfa:assistant-sidebar", "true");
        expect(readSidebarCollapsed(storage)).toBe(false);
    });

    it("is open, without an error, when storage throws", () => {
        const broken = {
            getItem: () => {
                throw new Error("denied");
            },
            setItem: () => {
                throw new Error("denied");
            },
        } as unknown as Storage;
        expect(readSidebarCollapsed(broken)).toBe(false);
        expect(() => writeSidebarCollapsed(true, broken)).not.toThrow();
    });
});
