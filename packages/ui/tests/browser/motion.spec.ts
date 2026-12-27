import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test.describe("reduced motion", () => {
  test("prefers-reduced-motion disables overlay animations", async ({ page }) => {
    await gotoFixture(page, "phase7");

    await page.getByRole("button", { name: "Open palette" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const dialogAnimation = await dialog.evaluate(
      (element) => getComputedStyle(element).animationName,
    );
    expect(dialogAnimation).toBe("none");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Show popover" }).click();
    const popover = page.getByText("Popover body");
    await expect(popover).toBeVisible();
    const popoverAnimation = await popover.evaluate(
      (element) => getComputedStyle(element).animationName,
    );
    expect(popoverAnimation).toBe("none");
  });
});
