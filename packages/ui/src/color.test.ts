import { describe, expect, test } from "vitest";
import {
  contrastText,
  deriveAccentTokens,
  luminance,
  mixColor,
  parseColor,
  toHex,
} from "./color";

describe("parseColor & toHex", () => {
  test("parses 3- and 6-digit hex", () => {
    expect(parseColor("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColor("#7C4DFF")).toEqual({ r: 124, g: 77, b: 255 });
    expect(toHex({ r: 124, g: 77, b: 255 })).toBe("#7c4dff");
  });

  test("parses rgb/rgba and rejects unknown formats", () => {
    expect(parseColor("rgb(37, 99, 235)")).toEqual({ r: 37, g: 99, b: 235 });
    expect(parseColor("rgba(37,99,235,0.5)")).toEqual({ r: 37, g: 99, b: 235 });
    expect(parseColor("hsl(200 50% 50%)")).toBeNull();
    expect(parseColor("var(--k-color-accent)")).toBeNull();
  });
});

describe("mixColor & luminance", () => {
  test("mix approaches the target color according to the weight", () => {
    const mixed = mixColor({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }, 0.5);
    expect(mixed).toEqual({ r: 127.5, g: 127.5, b: 127.5 });
  });

  test("white luminance > black luminance", () => {
    expect(luminance({ r: 255, g: 255, b: 255 })).toBeGreaterThan(
      luminance({ r: 0, g: 0, b: 0 }),
    );
  });
});

describe("contrastText", () => {
  test("picks white text on dark backgrounds and ink on light backgrounds", () => {
    expect(contrastText({ r: 20, g: 20, b: 20 })).toBe("#ffffff");
    expect(contrastText({ r: 255, g: 255, b: 255 })).toBe("#1b1530");
  });
});

describe("deriveAccentTokens", () => {
  test("derives every accent token", () => {
    const tokens = deriveAccentTokens("#2563eb");
    expect(tokens).toBeDefined();
    expect(tokens?.accentSoft).toMatch(/^#[0-9a-f]{6}$/);
    expect(tokens?.accentStrong).not.toBe("#2563eb");
    expect(tokens?.ring).toBe("#2563eb");
    expect(tokens?.switchOnBg).toBe("#2563eb");
    expect(tokens?.accentText).toMatch(/^#(ffffff|1b1530)$/);
  });

  test("invalid input returns undefined", () => {
    expect(deriveAccentTokens("var(--accent)")).toBeUndefined();
  });
});
