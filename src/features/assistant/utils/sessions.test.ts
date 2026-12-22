import { describe, expect, it } from "vitest";
import { SessionView } from "../types";
import { groupSessions } from "./sessions";

// Local times (no "Z"), so the test means the same thing in any time zone.
const now = new Date(2026, 11, 21, 10, 0, 0);
const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m, d, h, min).toISOString();
const session = (id: string, lastMessageAt: string): SessionView => ({ id, title: id, createdAt: lastMessageAt, lastMessageAt });

const shape = (sessions: SessionView[]) => groupSessions(sessions, now).map((g) => [g.label, g.sessions.map((s) => s.id)]);

describe("groupSessions", () => {
    it("puts each conversation in its group by local day", () => {
        expect(
            shape([
                session("today", at(2026, 11, 21, 9)),
                session("yesterday", at(2026, 11, 20)),
                session("3 days", at(2026, 11, 18)),
                session("20 days", at(2026, 11, 1)),
                session("60 days", at(2026, 9, 22)),
            ]),
        ).toEqual([
            ["Today", ["today"]],
            ["Yesterday", ["yesterday"]],
            ["Previous 7 days", ["3 days"]],
            ["Previous 30 days", ["20 days"]],
            ["Older", ["60 days"]],
        ]);
    });

    it("splits at local midnight", () => {
        expect(shape([session("after", at(2026, 11, 21, 0, 1)), session("before", at(2026, 11, 20, 23, 59))])).toEqual([
            ["Today", ["after"]],
            ["Yesterday", ["before"]],
        ]);
    });

    it("counts 7 and 30 days ago into the nearer group", () => {
        expect(shape([session("7", at(2026, 11, 14)), session("8", at(2026, 11, 13)), session("30", at(2026, 10, 21)), session("31", at(2026, 10, 20))])).toEqual([
            ["Previous 7 days", ["7"]],
            ["Previous 30 days", ["8", "30"]],
            ["Older", ["31"]],
        ]);
    });

    it("drops empty groups and keeps the server's order inside a group", () => {
        expect(shape([session("b", at(2026, 11, 21, 9)), session("a", at(2026, 11, 21, 8)), session("old", at(2025, 0, 1))])).toEqual([
            ["Today", ["b", "a"]],
            ["Older", ["old"]],
        ]);
    });

    it("returns nothing for no conversations", () => {
        expect(groupSessions([], now)).toEqual([]);
    });
});
