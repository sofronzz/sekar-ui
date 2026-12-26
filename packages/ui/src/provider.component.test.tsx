import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { SekarProvider, createSekarTheme, themeToCssVars } from "./provider";

describe("SekarProvider component", () => {
  it("applies theme variables to documentElement and restores them on unmount", () => {
    document.documentElement.style.removeProperty("--k-color-accent");
    const { unmount } = render(
      <SekarProvider theme={{ accent: "#2563eb" }}>
        <div />
      </SekarProvider>,
    );

    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe(
      "#2563eb",
    );

    unmount();
    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe("");
  });

  it("composes nested providers and restores the parent theme on unmount", () => {
    document.documentElement.style.removeProperty("--k-color-accent");
    document.documentElement.style.removeProperty("--k-color-bg");

    const outer = render(
      <SekarProvider theme={{ accent: "#111111", background: "#ffffff" }}>
        <div />
      </SekarProvider>,
    );
    const inner = render(
      <SekarProvider theme={{ accent: "#222222" }}>
        <div />
      </SekarProvider>,
    );

    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe(
      "#222222",
    );
    expect(document.documentElement.style.getPropertyValue("--k-color-bg")).toBe("#ffffff");

    inner.unmount();
    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe(
      "#111111",
    );

    outer.unmount();
    expect(document.documentElement.style.getPropertyValue("--k-color-accent")).toBe("");
    expect(document.documentElement.style.getPropertyValue("--k-color-bg")).toBe("");
  });

  it("renders on the server without useLayoutEffect warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const originalWindow = globalThis.window;
    // Simulate a server runtime where `window` is not defined.
    // @ts-expect-error -- remove window for the server render simulation
    delete globalThis.window;
    try {
      expect(() =>
        renderToString(
          <SekarProvider theme={{ accent: "#2563eb" }}>
            <span>server</span>
          </SekarProvider>,
        ),
      ).not.toThrow();
      const layoutWarnings = errorSpy.mock.calls.filter((args) =>
        String(args[0]).includes("useLayoutEffect"),
      );
      expect(layoutWarnings).toHaveLength(0);
    } finally {
      globalThis.window = originalWindow;
      errorSpy.mockRestore();
    }
  });
});

describe("createSekarTheme", () => {
  it("does not let explicit undefined values erase derived tokens", () => {
    const theme = createSekarTheme({ accent: "#2563eb", accentSoft: undefined });
    const vars = themeToCssVars({ accent: "#2563eb" });
    expect(theme.accentSoft).toBe(vars["--k-color-accent-soft"]);
    expect(theme.accent).toBe("#2563eb");
  });
});
