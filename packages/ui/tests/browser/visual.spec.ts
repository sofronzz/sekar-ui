import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

/**
 * Visual regression baselines for representative fixture pages. Baselines are
 * generated in Chromium; other engines skip this spec because font rasterization
 * differs across engines and operating systems.
 */
test.describe("visual regression", () => {
  test("components fixture", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 1400 });
    await gotoFixture(page, "components");
    await expect(page).toHaveScreenshot("components.png", {
      fullPage: true,
      animations: "disabled",
    });
  });

  test("phase7 components fixture", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 2000 });
    await gotoFixture(page, "phase7");
    await expect(page).toHaveScreenshot("phase7.png", {
      fullPage: true,
      animations: "disabled",
    });
  });

  test("data table basic fixture", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await gotoFixture(page, "data-table-basic");
    await expect(page).toHaveScreenshot("data-table-basic.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});
