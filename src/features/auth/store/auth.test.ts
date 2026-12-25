// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fakeToken } from "@/test/render";
import useAuthStore from "./auth";

const restore = async (accessToken: unknown) => {
    localStorage.setItem("auth-storage", JSON.stringify({ state: { accessToken }, version: 0 }));
    await useAuthStore.persist.rehydrate();
    return useAuthStore.getState().accessToken;
};

describe("the saved login", () => {
    it("is restored when its token can be read", async () => {
        const token = fakeToken("u1");
        expect(await restore(token)).toBe(token);
    });

    it.each(["garbage", "a.b.c", 42, null])("is dropped when the token is %j", async (token) => {
        expect(await restore(token)).toBeNull();
        // The actions survive the merge.
        expect(useAuthStore.getState().setAccessToken).toBeTypeOf("function");
    });
});
