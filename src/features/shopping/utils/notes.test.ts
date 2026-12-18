import { describe, expect, it } from "vitest";
import { ShoppingItem } from "../types";
import { EXTRAS_KEY, groupNotes } from "./notes";

const pancakes = { id: "r1", name: "Pancakes" };
const koshari = { id: "r2", name: "Koshari" };

const item = (id: string, recipes: ShoppingItem["recipes"], checked = false): ShoppingItem => ({
    id, name: id, quantity: "", recipes, checked,
});

describe("groupNotes", () => {
    it("always ends with an Extras note, even for an empty list", () => {
        expect(groupNotes([])).toEqual([{ key: EXTRAS_KEY, recipe: null, entries: [], left: 0 }]);
    });

    it("pins each item on its first recipe's note, in the order recipes first appear, Extras last", () => {
        const notes = groupNotes([
            item("milk", []),
            item("lentils", [koshari]),
            item("flour", [pancakes]),
            item("eggs", [koshari]),
        ]);
        expect(notes.map(n => n.key)).toEqual(["r2", "r1", EXTRAS_KEY]);
        expect(notes[0].entries.map(e => e.item.id)).toEqual(["lentils", "eggs"]);
        expect(notes[2].entries.map(e => e.item.id)).toEqual(["milk"]);
    });

    it("shows a shared item once, naming the other recipes it's also for", () => {
        const notes = groupNotes([item("onion", [pancakes, koshari])]);
        expect(notes.map(n => n.key)).toEqual(["r1", EXTRAS_KEY]);
        expect(notes[0].entries[0].also).toEqual(["Koshari"]);
    });

    it("puts what's left to buy first inside a note, and counts it", () => {
        const notes = groupNotes([
            item("a", [pancakes], true),
            item("b", [pancakes]),
            item("c", [pancakes], true),
            item("d", [pancakes]),
        ]);
        expect(notes[0].entries.map(e => e.item.id)).toEqual(["b", "d", "a", "c"]);
        expect(notes[0].left).toBe(2);
    });

    it("sinks finished notes below ones still to shop for, but keeps Extras last", () => {
        const notes = groupNotes([
            item("flour", [pancakes], true),
            item("lentils", [koshari]),
            item("salt", [], true),
        ]);
        expect(notes.map(n => [n.key, n.left])).toEqual([["r2", 1], ["r1", 0], [EXTRAS_KEY, 0]]);
    });
});
