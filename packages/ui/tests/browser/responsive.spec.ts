import { expect, test } from "@playwright/test";
import {
  expectFocusNotClipped,
  expectVisibleKeyboardFocus,
  focusByKeyboard,
  gotoFixture,
} from "./helpers";

const viewports = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 375, height: 812 },
] as const;

for (const viewport of viewports) {
  test.describe(`responsive: ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("keeps controls keyboard reachable without page-level horizontal overflow", async ({
      page,
    }) => {
      await gotoFixture(page, "data-table-full");

      const pageOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(
        pageOverflow,
        `page overflows horizontally by ${pageOverflow}px at ${viewport.name}`,
      ).toBeLessThanOrEqual(1);

      const search = page.getByRole("searchbox", { name: "Cari di tabel" });
      await expectVisibleKeyboardFocus(page, search);
      await expectFocusNotClipped(search);

      const roleSort = page.getByRole("button", {
        name: "Role",
        exact: true,
      });
      await expectVisibleKeyboardFocus(page, roleSort);

      const nextPage = page.getByRole("button", {
        name: "Halaman berikutnya",
      });
      await expectVisibleKeyboardFocus(page, nextPage);
      await expectFocusNotClipped(nextPage);

      const editAlice = page.getByRole("button", {
        name: "Edit Alice Johnson",
      });
      await focusByKeyboard(page, editAlice);
      await expect(editAlice).toBeFocused();

      const tableMetrics = await page.evaluate(() => {
        const table = document.querySelector("table");
        const wrapper = table?.parentElement;
        if (!wrapper) return null;
        const style = window.getComputedStyle(wrapper);
        return {
          scrollWidth: wrapper.scrollWidth,
          clientWidth: wrapper.clientWidth,
          overflowX: style.overflowX,
        };
      });
      test.info().annotations.push({
        type: "table-overflow",
        description: JSON.stringify(tableMetrics),
      });
    });
  });
}
