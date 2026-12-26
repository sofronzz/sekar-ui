import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import {
  SekarProvider,
  createSekarTheme,
  getThemeInitScript,
  themeToCssText,
  themeToCssVars,
} from "./provider";

afterEach(() => {
  document.documentElement.removeAttribute("data-sekar-theme");
  window.localStorage.clear();
});

describe("SekarProvider modes", () => {
  it("sets and restores the document mode attribute (dark/system)", () => {
    const dark = render(
      <SekarProvider mode="dark">
        <div />
      </SekarProvider>,
    );
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "dark");
    dark.unmount();
    expect(document.documentElement).not.toHaveAttribute("data-sekar-theme");

    const system = render(
      <SekarProvider mode="system">
        <div />
      </SekarProvider>,
    );
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "system");
    system.unmount();
    expect(document.documentElement).not.toHaveAttribute("data-sekar-theme");
  });

  it("applies theme variables and mode together and restores on unmount", () => {
    const view = render(
      <SekarProvider mode="dark" theme={{ accent: "#2563eb" }}>
        <div />
      </SekarProvider>,
    );
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "dark");
    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe(
      "#2563eb",
    );
    view.unmount();
    expect(document.documentElement).not.toHaveAttribute("data-sekar-theme");
    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe("");
  });

  it("composes nested document modes and restores the parent mode", () => {
    const outer = render(
      <SekarProvider mode="dark">
        <div />
      </SekarProvider>,
    );
    const inner = render(
      <SekarProvider mode="light">
        <div />
      </SekarProvider>,
    );
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "light");
    inner.unmount();
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "dark");
    outer.unmount();
    expect(document.documentElement).not.toHaveAttribute("data-sekar-theme");
  });
});

describe("SekarProvider local scope", () => {
  it("scopes variables and mode to a wrapper without touching documentElement", () => {
    render(
      <SekarProvider scope="local" mode="dark" theme={{ accent: "#2563eb" }}>
        <button type="button">Scoped</button>
      </SekarProvider>,
    );

    const scope = document.querySelector('[data-sekar-scope]');
    expect(scope).toHaveAttribute("data-sekar-theme", "dark");
    expect(scope).toHaveStyle({ display: "contents" });
    expect((scope as HTMLElement).style.getPropertyValue("--k-color-accent")).toBe(
      "#2563eb",
    );
    expect(document.documentElement).not.toHaveAttribute("data-sekar-theme");
    expect(screen.getByRole("button", { name: "Scoped" })).toBeInTheDocument();
  });

  it("is server-rendered with scoped vars (no flash)", () => {
    const html = renderToString(
      <SekarProvider scope="local" mode="dark" theme={{ accent: "#2563eb" }}>
        <span>child</span>
      </SekarProvider>,
    );
    expect(html).toContain('data-sekar-theme="dark"');
    expect(html).toContain("--k-color-accent:#2563eb");
    expect(html).toContain("display:contents");
  });
});

describe("SSR helpers", () => {
  it("builds a CSS rule with theme variables", () => {
    const css = themeToCssText({ accent: "#2563eb" }, ":root");
    expect(css.startsWith(":root{")).toBe(true);
    expect(css).toContain("--k-color-accent:#2563eb;");
  });

  it("getThemeInitScript restores the stored mode", () => {
    window.localStorage.setItem("sekar-theme", "dark");
    // Execute the generated snippet in the jsdom window.
    new Function(getThemeInitScript())();
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "dark");
  });

  it("getThemeInitScript falls back to the default mode", () => {
    new Function(getThemeInitScript({ defaultMode: "system" }))();
    expect(document.documentElement).toHaveAttribute("data-sekar-theme", "system");
  });
});

describe("dark accent derivation", () => {
  it("derives different accent-soft tokens for light and dark modes", () => {
    const light = createSekarTheme({ accent: "#2563eb" }, { mode: "light" });
    const dark = createSekarTheme({ accent: "#2563eb" }, { mode: "dark" });
    expect(light.accentSoft).not.toBe(dark.accentSoft);
    expect(themeToCssVars({ accent: "#2563eb" }, { mode: "dark" })["--k-color-accent-soft"]).toBe(
      dark.accentSoft,
    );
  });
});
