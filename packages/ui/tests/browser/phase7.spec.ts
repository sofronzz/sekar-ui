import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test.describe("Phase 7 components", () => {
  test("TreeView expands, navigates and selects with the keyboard", async ({ page }) => {
    await gotoFixture(page, "phase7");

    const rootA = page.getByRole("treeitem", { name: "Folder A" });
    await rootA.focus();
    await page.keyboard.press("ArrowRight");
    await expect(rootA).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("ArrowDown");
    const childA1 = page.getByRole("treeitem", { name: "File A1" });
    await expect(childA1).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("tree-output")).toHaveText("a1");

    await page.keyboard.press("ArrowLeft");
    await expect(rootA).toBeFocused();
  });

  test("Resizable panels resize with the keyboard", async ({ page }) => {
    await gotoFixture(page, "phase7");

    const separator = page.getByRole("separator", { name: "Resize panels" });
    await separator.focus();
    await expect(separator).toHaveAttribute("aria-valuenow", "50");
    await page.keyboard.press("ArrowRight");
    await expect(separator).toHaveAttribute("aria-valuenow", "55");
    await expect(page.getByTestId("layout-output")).toHaveText("55/45");
  });

  test("DateCalendar navigates and selects days with the keyboard", async ({ page }) => {
    await gotoFixture(page, "phase7");

    const grid = page.getByRole("grid", { name: "Choose date" });
    const day1 = grid.getByRole("button", { name: "1 January 2024", exact: true });
    await day1.focus();
    await page.keyboard.press("ArrowRight");
    await expect(
      grid.getByRole("button", { name: "2 January 2024", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("calendar-output")).toHaveText("2024-01-02");
  });

  test("CommandPalette filters and runs a command", async ({ page }) => {
    await gotoFixture(page, "phase7");

    await page.getByRole("button", { name: "Open palette" }).click();
    const input = page.getByRole("combobox");
    await expect(input).toBeVisible();
    await input.fill("save");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("palette-output")).toHaveText("save");
    await expect(page.getByRole("combobox")).toHaveCount(0);
  });

  test("DateRangePicker selects a range across calendars", async ({ page }) => {
    await gotoFixture(page, "phase7");

    await page.locator('[data-slot="date-range-picker-trigger"]').click();
    const dialog = page.getByRole("dialog", { name: "Select date" });
    await dialog
      .getByRole("button", { name: "15 January 2024", exact: true })
      .click();
    await expect(page.getByTestId("range-output")).toContainText("2024-01-15");
    await expect(page.getByTestId("range-output")).toContainText("2024-01-10");
  });

  test("Slider updates with keyboard", async ({ page }) => {
    await gotoFixture(page, "phase7");

    const thumb = page.getByRole("slider", { name: "Volume" });
    await thumb.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("slider-output")).toHaveText("50");
  });
});
