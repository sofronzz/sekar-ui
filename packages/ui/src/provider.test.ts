import { describe, expect, test } from "vitest";
import { themeToCssVars } from "./provider";

describe("themeToCssVars", () => {
  test("maps fonts, colors, and shadow to CSS variables", () => {
    const vars = themeToCssVars({
      fontDisplay: '"Inter", sans-serif',
      fontBody: '"Inter Variable", sans-serif',
      fontMono: '"JetBrains Mono", monospace',
      accent: "#2563eb",
      background: "#ffffff",
      shadow: "#000000",
    });

    expect(vars["--k-font-display"]).toBe('"Inter", sans-serif');
    expect(vars["--k-font-sans"]).toBe('"Inter Variable", sans-serif');
    expect(vars["--k-font-mono"]).toBe('"JetBrains Mono", monospace');
    expect(vars["--k-color-accent"]).toBe("#2563eb");
    expect(vars["--k-color-bg"]).toBe("#ffffff");
    expect(vars["--k-color-shadow"]).toBe("#000000");
  });

  test("numeric radius is converted to px and applies to all radius tokens", () => {
    const vars = themeToCssVars({ radius: 12 });
    expect(vars["--k-radius-md"]).toBe("12px");
    expect(vars["--k-radius-full"]).toBe("12px");
  });

  test("string radius is used as-is and empty fields are ignored", () => {
    const vars = themeToCssVars({ radius: "0.75rem" });
    expect(vars["--k-radius-lg"]).toBe("0.75rem");
    expect(Object.keys(vars).every((key) => key.startsWith("--k-"))).toBe(true);
    expect(Object.keys(themeToCssVars({}))).toHaveLength(0);
  });
});

describe("themeToCssVars — accent derivation", () => {
  test("accent fills derived tokens that were not set explicitly", () => {
    const vars = themeToCssVars({ accent: "#2563eb" });
    expect(vars["--k-color-accent"]).toBe("#2563eb");
    expect(vars["--k-color-accent-strong"]).toBeDefined();
    expect(vars["--k-color-accent-alt"]).toBeDefined();
    expect(vars["--k-color-accent-soft"]).toBeDefined();
    expect(vars["--k-color-accent-hover"]).toBeDefined();
    expect(vars["--k-color-ring"]).toBe("#2563eb");
    expect(vars["--k-color-switch-on-bg"]).toBe("#2563eb");
    expect(vars["--k-color-accent-text"]).toBeDefined();
  });

  test("explicit overrides win over derived values", () => {
    const vars = themeToCssVars({
      accent: "#2563eb",
      accentSoft: "#eeeeee",
      accentText: "#000000",
    });
    expect(vars["--k-color-accent-soft"]).toBe("#eeeeee");
    expect(vars["--k-color-accent-text"]).toBe("#000000");
  });

  test("invalid accent only sets --k-color-accent without derived tokens", () => {
    const vars = themeToCssVars({ accent: "var(--brand)" });
    expect(vars["--k-color-accent"]).toBe("var(--brand)");
    expect(vars["--k-color-accent-strong"]).toBeUndefined();
  });
});
