import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { describe, expect, it, vi } from "vitest";
import MessageContent from "./MessageContent";

// Node has no window; linkTarget only needs the origin.
vi.stubGlobal("window", { location: { origin: "https://wasfa.app" } });

const html = (markdown: string) =>
    renderToStaticMarkup(
        <StaticRouter location="/">
            <MessageContent markdown={markdown} />
        </StaticRouter>,
    );

describe("MessageContent", () => {
    it("renders bold text and lists, with dir=auto on each item", () => {
        expect(html("**Koshari**")).toContain("<strong");
        const list = html("- a\n- b");
        expect(list).toContain("<ul");
        expect(list).toContain('<li dir="auto"');
    });

    it("drops raw HTML instead of rendering it", () => {
        const out = html("<script>alert(1)</script>\n\nsafe <b>x</b>");
        expect(out).not.toContain("<script");
        expect(out).not.toContain("<b>");
        expect(out).toContain("safe");
    });

    it("shows only the alt text of an image", () => {
        const out = html("![a bowl of koshari](http://x/y.png)");
        expect(out).not.toContain("<img");
        expect(out).toContain("a bowl of koshari");
    });

    it("links app paths in the same tab", () => {
        const out = html("[a](/recipe/1)");
        expect(out).toContain('href="/recipe/1"');
        expect(out).not.toContain("target=");
    });

    it("opens other sites in a new tab, safely, and says so", () => {
        const out = html("[b](https://x.com)");
        expect(out).toContain('target="_blank"');
        expect(out).toContain('rel="noopener noreferrer nofollow"');
        expect(out).toContain("(opens in a new tab)");
    });

    it("never outputs a javascript: link", () => {
        const out = html("[c](javascript:alert(1))");
        expect(out).not.toContain("javascript:");
        expect(out).not.toContain("<a");
        expect(out).toContain("c");
    });

    it("lets an Arabic paragraph choose its own direction", () => {
        expect(html("إليك وصفتين بالبيض")).toContain('<p dir="auto"');
    });

    it("keeps the syntax tree out of the DOM", () => {
        expect(html("hello")).not.toContain("node=");
    });
});
