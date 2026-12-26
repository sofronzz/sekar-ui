import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  RichTextEditor,
  sanitizeRichText,
} from "../../react/src/components/rich-text-editor/rich-text-editor";

describe("sanitizeRichText", () => {
  it("strips javascript URLs even with embedded control characters", () => {
    const out = sanitizeRichText('<a href="java\tscript:alert(1)">click</a>');
    expect(out).not.toMatch(/javascript\s*:/i);
    expect(out).not.toContain("href");
    expect(out).toContain("click");
  });

  it("rejects data: and vbscript: URLs", () => {
    const img = sanitizeRichText('<img src="data:text/html;base64,PHNjcmlwdD4=" alt="x">');
    expect(img).not.toContain("data:");
    expect(img).toContain("alt");

    const link = sanitizeRichText('<a href="vbscript:msgbox(1)">x</a>');
    expect(link).not.toContain("vbscript:");
  });

  it("keeps safe http(s) links and forces rel noopener noreferrer", () => {
    const out = sanitizeRichText(
      '<a href="https://example.com" target="_self" onclick="alert(1)">ok</a>',
    );
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).not.toContain("onclick");
    expect(out).not.toContain("target=");
  });

  it("removes dangerous elements and unwraps unknown tags", () => {
    const out = sanitizeRichText(
      '<section><script>alert(1)</script><p onclick="x">hello</p></section>',
    );
    expect(out).toBe("<p>hello</p>");
  });

  it("handles deeply nested markup without throwing", () => {
    const deep = `${"<div>".repeat(400)}<p>deep</p>${"</div>".repeat(400)}`;
    expect(() => sanitizeRichText(deep)).not.toThrow();
  });

  it("fails closed when DOMParser is unavailable", () => {
    const original = globalThis.DOMParser;
    // @ts-expect-error simulate a non-DOM environment
    globalThis.DOMParser = undefined;
    try {
      expect(sanitizeRichText("<p>x</p>")).toBe("");
    } finally {
      globalThis.DOMParser = original;
    }
  });
});

describe("RichTextEditor security behavior", () => {
  it("sanitizes externally supplied HTML before rendering", () => {
    render(
      <RichTextEditor
        aria-label="Editor"
        value={'<img src="x" onerror="window.__x=1"><script>window.__x=2</script><p>ok</p>'}
      />,
    );
    const editor = screen.getByRole("textbox", { name: "Editor" });
    expect(editor.innerHTML).not.toContain("<script");
    expect(editor.innerHTML).not.toContain("onerror");
    expect(editor.innerHTML).toContain("ok");
  });

  it("can opt out of sanitizing trusted HTML", () => {
    render(
      <RichTextEditor
        aria-label="Editor"
        sanitize={false}
        value={'<a href="https://example.com" onclick="x">ok</a>'}
      />,
    );
    const editor = screen.getByRole("textbox", { name: "Editor" });
    expect(editor.innerHTML).toContain("onclick");
  });

  it("validates URLs in the inline link panel and never calls window.prompt", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor aria-label="Editor" />);

    await user.click(screen.getByRole("button", { name: "Insert link" }));
    const urlInput = screen.getByLabelText("Link URL");
    await user.clear(urlInput);
    await user.type(urlInput, "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/valid URL/i);
  });

  it("supports arrow-key navigation across toolbar buttons", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor aria-label="Editor" />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
  });
});
