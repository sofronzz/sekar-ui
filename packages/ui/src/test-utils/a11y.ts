import axe from "axe-core";
import {
  render,
  type RenderOptions,
  type RenderResult,
} from "@testing-library/react";
import type { ReactElement } from "react";
import { expect } from "vitest";

/** Result of `axe.run`. */
export type AxeRunResult = axe.AxeResults;

/** `axe.run` options. */
export type AxeRunOptions = axe.RunOptions;

/**
 * Default axe options for the jsdom environment.
 *
 * Two rules are disabled for jsdom only because they depend on layout
 * rendering and a 2D canvas that jsdom does not provide (axe calls
 * `canvas.getContext` and raises "Not implemented"):
 * - `color-contrast`: rendered colors/layout are not computed by jsdom.
 * - `label-content-name-mismatch`: visible-text extraction uses canvas-based
 *   icon-ligature detection.
 * Contrast and visual label matching still have to be verified in a browser.
 * Every other axe rule stays enabled.
 */
const JSDOM_AXE_OPTIONS = {
  rules: {
    "color-contrast": { enabled: false },
    "label-content-name-mismatch": { enabled: false },
  },
} satisfies axe.RunOptions;

/** Options for {@link renderAndCheckA11y}. */
export interface RenderAndCheckA11yOptions {
  /** Options forwarded to Testing Library's `render`. */
  renderOptions?: RenderOptions;
  /** Options forwarded to `axe.run`. */
  axeOptions?: AxeRunOptions;
}

/** Testing Library render result together with the axe audit result. */
export interface RenderWithA11yResult extends RenderResult {
  a11y: AxeRunResult;
}

/** Format axe violations into a readable message for failed assertions. */
export function formatA11yViolations(results: AxeRunResult): string {
  if (results.violations.length === 0) return "no accessibility violations";
  return results.violations
    .map((violation) => {
      const targets = violation.nodes
        .map((node) => node.target.join(" "))
        .join(", ");
      const impact = violation.impact ?? "unknown";
      const suffix = targets ? ` — target: ${targets}` : "";
      return `${violation.id} [${impact}]: ${violation.help}${suffix}`;
    })
    .join("\n");
}

/**
 * Run axe-core against an already-rendered element.
 *
 * Axe options are not changed globally; callers can pass `axeOptions` when a
 * specific context is needed.
 */
export async function checkA11y(
  container: Element,
  axeOptions?: AxeRunOptions,
): Promise<AxeRunResult> {
  const options: AxeRunOptions = {
    ...axeOptions,
    rules: {
      ...JSDOM_AXE_OPTIONS.rules,
      ...axeOptions?.rules,
    },
  };
  return axe.run(container, options);
}

/**
 * Render a component with Testing Library and then run axe against the container.
 *
 * @param ui The React element to render.
 * @param options Render and axe options (optional).
 */
export async function renderAndCheckA11y(
  ui: ReactElement,
  { renderOptions, axeOptions }: RenderAndCheckA11yOptions = {},
): Promise<RenderWithA11yResult> {
  const result = render(ui, renderOptions);
  const a11y = await checkA11y(result.container, axeOptions);
  return { ...result, a11y };
}

/** Assert that the axe results contain no violations. */
export function expectNoA11yViolations(results: AxeRunResult): void {
  expect(results.violations, formatA11yViolations(results)).toEqual([]);
}
