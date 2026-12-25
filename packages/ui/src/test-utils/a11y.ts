import axe from "axe-core";
import {
  render,
  type RenderOptions,
  type RenderResult,
} from "@testing-library/react";
import type { ReactElement } from "react";
import { expect } from "vitest";

/** Hasil `axe.run`. */
export type AxeRunResult = axe.AxeResults;

/** Opsi `axe.run`. */
export type AxeRunOptions = axe.RunOptions;

/**
 * Opsi axe default untuk lingkungan jsdom.
 *
 * Dua aturan dinonaktifkan khusus untuk jsdom karena bergantung pada render
 * layout dan canvas 2D yang tidak disediakan jsdom (axe memanggil
 * `canvas.getContext` dan memunculkan error "Not implemented"):
 * - `color-contrast`: warna/layout hasil render tidak dihitung jsdom.
 * - `label-content-name-mismatch`: ekstraksi teks terlihat memakai deteksi
 *   icon-ligature berbasis canvas.
 * Kontras dan kecocokan label visual tetap harus diverifikasi di browser.
 * Semua aturan axe lain tetap aktif.
 */
const JSDOM_AXE_OPTIONS = {
  rules: {
    "color-contrast": { enabled: false },
    "label-content-name-mismatch": { enabled: false },
  },
} satisfies axe.RunOptions;

/** Opsi untuk {@link renderAndCheckA11y}. */
export interface RenderAndCheckA11yOptions {
  /** Opsi yang diteruskan ke `render` dari Testing Library. */
  renderOptions?: RenderOptions;
  /** Opsi yang diteruskan ke `axe.run`. */
  axeOptions?: AxeRunOptions;
}

/** Hasil render Testing Library beserta hasil audit axe. */
export interface RenderWithA11yResult extends RenderResult {
  a11y: AxeRunResult;
}

/** Format pelanggaran axe menjadi pesan yang bisa dibaca saat assertion gagal. */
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
 * Jalankan axe-core terhadap elemen yang sudah dirender.
 *
 * Opsi axe tidak diubah secara global; pemanggil dapat memberikan `axeOptions`
 * bila butuh konteks khusus.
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
 * Render komponen dengan Testing Library lalu jalankan axe terhadap container.
 *
 * @param ui Elemen React yang akan dirender.
 * @param options Opsi render dan axe (opsional).
 */
export async function renderAndCheckA11y(
  ui: ReactElement,
  { renderOptions, axeOptions }: RenderAndCheckA11yOptions = {},
): Promise<RenderWithA11yResult> {
  const result = render(ui, renderOptions);
  const a11y = await checkA11y(result.container, axeOptions);
  return { ...result, a11y };
}

/** Assert bahwa hasil axe tidak memiliki pelanggaran. */
export function expectNoA11yViolations(results: AxeRunResult): void {
  expect(results.violations, formatA11yViolations(results)).toEqual([]);
}
