import { expect, type Locator, type Page } from "@playwright/test";

/** Buka halaman fixture dengan skenario yang diminta dan tunggu CSS/font siap. */
export async function gotoFixture(page: Page, scenario: string): Promise<void> {
  await page.goto(`/tests/browser/fixture/?scenario=${scenario}`);
  await page.locator("h1").waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

/** Mulai dari awal dokumen lalu tekan Tab sampai elemen target menerima fokus. */
export async function focusByKeyboard(
  page: Page,
  target: Locator,
  maxTabs = 100,
): Promise<void> {
  await page.evaluate(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
  });

  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press("Tab");
    const isFocused = await target
      .evaluate((element) => element === document.activeElement)
      .catch(() => false);
    if (isFocused) return;
  }

  throw new Error(`Element was not reachable by Tab within ${maxTabs} presses`);
}

/** Gaya fokus yang dibutuhkan untuk memeriksa indikator visual. */
export interface FocusStyleSnapshot {
  boxShadow: string;
  outlineStyle: string;
  outlineWidth: string;
  outlineColor: string;
}

export async function readFocusStyle(
  locator: Locator,
): Promise<FocusStyleSnapshot> {
  return locator.evaluate((element) => {
    const style = window.getComputedStyle(element);
    return {
      boxShadow: style.boxShadow,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
    };
  });
}

export function hasVisibleFocusIndicator(styles: FocusStyleSnapshot): boolean {
  const hasShadow =
    styles.boxShadow !== "none" && styles.boxShadow.trim() !== "";
  const hasOutline =
    styles.outlineStyle !== "none" && parseFloat(styles.outlineWidth) > 0;
  return hasShadow || hasOutline;
}

export function focusStylesChanged(
  before: FocusStyleSnapshot,
  after: FocusStyleSnapshot,
): boolean {
  return (
    before.boxShadow !== after.boxShadow ||
    before.outlineStyle !== after.outlineStyle ||
    before.outlineWidth !== after.outlineWidth ||
    before.outlineColor !== after.outlineColor
  );
}

/**
 * Cek apakah area indikator fokus (4px di luar elemen, atau 0px untuk inset)
 * terpotong oleh ancestor dengan overflow hidden/auto/scroll/clip.
 */
export async function getFocusClippingAncestors(
  locator: Locator,
): Promise<string[]> {
  return locator.evaluate((element) => {
    const style = window.getComputedStyle(element);
    const isInset = style.boxShadow.includes("inset");
    const padding = isInset ? 0 : 4;
    const rect = element.getBoundingClientRect();
    const expanded = {
      left: rect.left - padding,
      top: rect.top - padding,
      right: rect.right + padding,
      bottom: rect.bottom + padding,
    };

    const clippedBy: string[] = [];
    let ancestor = element.parentElement;
    while (ancestor && ancestor !== document.documentElement) {
      const ancestorStyle = window.getComputedStyle(ancestor);
      const overflow = `${ancestorStyle.overflowX} ${ancestorStyle.overflowY}`;
      if (/(hidden|auto|scroll|clip)/.test(overflow)) {
        const ancestorRect = ancestor.getBoundingClientRect();
        const clipped =
          expanded.left < ancestorRect.left - 0.5 ||
          expanded.right > ancestorRect.right + 0.5 ||
          expanded.top < ancestorRect.top - 0.5 ||
          expanded.bottom > ancestorRect.bottom + 0.5;
        if (clipped) {
          const slot = ancestor instanceof HTMLElement ? ancestor.dataset.slot : undefined;
          const identifier = slot
            ? `${ancestor.tagName.toLowerCase()}[data-slot="${slot}"]`
            : ancestor.tagName.toLowerCase();
          clippedBy.push(`${identifier} (overflow ${ancestorStyle.overflowX}/${ancestorStyle.overflowY})`);
        }
      }
      ancestor = ancestor.parentElement;
    }
    return clippedBy;
  });
}

interface ElementFocusStyles {
  self: FocusStyleSnapshot;
  parent: FocusStyleSnapshot | null;
}

async function readElementFocusStyles(
  locator: Locator,
): Promise<ElementFocusStyles> {
  return locator.evaluate((element) => {
    const read = (target: Element): FocusStyleSnapshot => {
      const style = window.getComputedStyle(target);
      return {
        boxShadow: style.boxShadow,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineColor: style.outlineColor,
      };
    };
    return {
      self: read(element),
      parent: element.parentElement ? read(element.parentElement) : null,
    };
  });
}

/** Fokus via keyboard lalu pastikan indikator fokus berubah dan terlihat. */
export async function expectVisibleKeyboardFocus(
  page: Page,
  target: Locator,
): Promise<FocusStyleSnapshot> {
  const before = await readElementFocusStyles(target);
  await focusByKeyboard(page, target);
  const after = await readElementFocusStyles(target);

  const selfVisible =
    hasVisibleFocusIndicator(after.self) &&
    focusStylesChanged(before.self, after.self);
  const parentVisible =
    after.parent !== null &&
    before.parent !== null &&
    hasVisibleFocusIndicator(after.parent) &&
    focusStylesChanged(before.parent, after.parent);

  expect(
    selfVisible || parentVisible,
    `Focus indicator did not visibly change for ${await target.evaluate(
      (element) => element.outerHTML.slice(0, 120),
    )}`,
  ).toBe(true);
  return after.self;
}

/** Pastikan tidak ada ancestor overflow yang memotong area ring fokus. */
export async function expectFocusNotClipped(locator: Locator): Promise<void> {
  const clippedBy = await getFocusClippingAncestors(locator);
  expect(clippedBy, `Focus indicator clipped by: ${clippedBy.join(", ")}`).toEqual(
    [],
  );
}
