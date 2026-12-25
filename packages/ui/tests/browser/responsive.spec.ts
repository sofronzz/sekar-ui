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

    test("supports horizontal table scrolling and keeps nested controls usable", async ({
      page,
    }) => {
      await gotoFixture(page, "data-table-full");
      const wrapper = page.locator("table").locator("..");
      const metrics = await wrapper.evaluate((element) => {
        const style = window.getComputedStyle(element);
        return {
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
          overflowX: style.overflowX,
        };
      });
      expect(metrics.overflowX).toBe("auto");

      if (viewport.name === "mobile") {
        expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);

        const maxScrollLeft = await wrapper.evaluate((element) => {
          element.scrollLeft = element.scrollWidth;
          return element.scrollLeft;
        });
        expect(maxScrollLeft).toBeGreaterThan(0);

        const editAlice = page.getByRole("button", {
          name: "Edit Alice Johnson",
        });
        await expect(editAlice).toBeInViewport();
        await editAlice.click();
        await expect(page.getByTestId("nested-click-output")).toHaveText(
          "button:Alice Johnson",
        );
        await expect(page.getByTestId("row-click-output")).toHaveText("");

        const viewAlice = page.getByRole("link", {
          name: "View Alice Johnson",
        });
        await viewAlice.click();
        await expect(page.getByTestId("nested-click-output")).toHaveText(
          "button:Alice Johnson,link:Alice Johnson",
        );
        await expect(page.getByTestId("row-click-output")).toHaveText("");

        await wrapper.evaluate((element) => {
          element.scrollLeft = 0;
        });
        const editByKeyboard = page.getByRole("button", {
          name: "Edit Alice Johnson",
        });
        await focusByKeyboard(page, editByKeyboard);
        await expect(editByKeyboard).toBeFocused();
        await expect(editByKeyboard).toBeInViewport();
        const scrollAfterFocus = await wrapper.evaluate(
          (element) => element.scrollLeft,
        );
        expect(scrollAfterFocus).toBeGreaterThan(0);

        const aliceCheckbox = page.getByRole("checkbox", {
          name: "Pilih baris: Alice Johnson",
        });
        await aliceCheckbox.click();
        await expect(aliceCheckbox).toBeChecked();
        await expect(page.getByTestId("selection-output")).toHaveText(
          "Alice Johnson",
        );

        const roleSort = page.getByRole("button", {
          name: "Role",
          exact: true,
        });
        await roleSort.click();
        await expect(
          page.getByRole("columnheader", { name: "Role" }),
        ).toHaveAttribute("aria-sort", "ascending");
      } else {
        expect(metrics.scrollWidth).toBeLessThanOrEqual(
          metrics.clientWidth + 1,
        );
      }
    });
  });
}
