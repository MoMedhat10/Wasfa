import { describe, expect, it } from "vitest";
import { fitItem, listText } from "./listText";

const item = (name: string, quantity = "", checked = false) => ({ id: name, name, quantity, recipes: [], checked });

describe("listText", () => {
    it("lists what's still to buy, with amounts", () => {
        expect(listText([item("rice", "2 cups"), item("eggs"), item("milk", "1 l", true)])).toBe("Shopping list\n• 2 cups rice\n• eggs");
    });

    it("says so when everything is ticked off", () => {
        expect(listText([item("milk", "", true)])).toBe("Nothing left to buy.");
        expect(listText([])).toBe("Nothing left to buy.");
    });
});

describe("fitItem", () => {
    it("trims and keeps names and amounts within the API's limits", () => {
        expect(fitItem(`  ${"a".repeat(70)} `, ` ${"1".repeat(50)}`)).toEqual({ name: "a".repeat(60), quantity: "1".repeat(40) });
        expect(fitItem("rice")).toEqual({ name: "rice", quantity: "" });
    });
});
