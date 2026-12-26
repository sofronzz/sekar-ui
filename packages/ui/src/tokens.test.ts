import { describe, expect, test } from "vitest";
import primitives from "../../tokens/src/primitives.tokens.json";
import semantic from "../../tokens/src/semantic.tokens.json";
import components from "../../tokens/src/components.tokens.json";
import { contrastRatio, parseColor } from "./color";

describe("token sources", () => {
  test("light and dark semantic palettes expose the same keys", () => {
    expect(Object.keys(semantic.dark).sort()).toEqual(Object.keys(semantic.light).sort());
  });

  test("every semantic token has a non-empty value", () => {
    for (const mode of ["light", "dark"] as const) {
      for (const [key, value] of Object.entries(semantic[mode])) {
        expect(value, `${mode}.${key}`).toBeTruthy();
      }
    }
  });

  test("primitives include motion, focus ring, state, palette and z-index scales", () => {
    expect(Object.keys(primitives.motion).length).toBeGreaterThan(0);
    expect(primitives.focusRing.width).toBeTruthy();
    expect(primitives.focusRing.offset).toBeTruthy();
    expect(primitives.state["disabled-opacity"]).toBeTruthy();
    expect(primitives.z.popover).toBeTruthy();
    expect(primitives.z.tooltip).toBeTruthy();
    expect(primitives.palette.purple["500"]).toBeTruthy();
  });

  test("component tokens reference semantic tokens", () => {
    expect(components.button.bg).toContain("var(--k-color-accent)");
    expect(components.focus.color).toContain("var(--k-color-ring)");
  });
});

describe("semantic contrast (WCAG)", () => {
  const pairs: Array<[string, string]> = [
    ["text", "bg"],
    ["textMuted", "bg"],
    ["text", "surface"],
    ["accentText", "accent"],
    ["dangerText", "dangerSoft"],
    ["successText", "successSoft"],
    ["infoText", "infoSoft"],
  ];

  for (const mode of ["light", "dark"] as const) {
    test(`${mode} palette meets contrast targets for key text pairs`, () => {
      const palette = semantic[mode] as Record<string, string>;
      for (const [fg, bg] of pairs) {
        const fgRgb = parseColor(palette[fg]!);
        const bgRgb = parseColor(palette[bg]!);
        expect(fgRgb, `${mode}.${fg}`).not.toBeNull();
        expect(bgRgb, `${mode}.${bg}`).not.toBeNull();
        const ratio = contrastRatio(fgRgb!, bgRgb!);
        const minimum = fg === "text" || fg === "accentText" ? 4.5 : 4.5;
        expect(ratio, `${mode}: ${fg} on ${bg} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(
          minimum,
        );
      }
    });
  }
});
