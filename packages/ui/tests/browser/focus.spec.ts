import { expect, test } from "@playwright/test";
import {
  expectFocusNotClipped,
  expectVisibleKeyboardFocus,
  gotoFixture,
} from "./helpers";

test.describe("focus visibility", () => {
  test("Button, Tabs, NavigationItem, and FileUpload show visible, unclipped focus indicators", async ({
    page,
  }) => {
    await gotoFixture(page, "components");

    const button = page.getByRole("button", { name: "Save changes" });
    await expectVisibleKeyboardFocus(page, button);
    await expectFocusNotClipped(button);

    const tab = page.getByRole("tab", { name: "Overview" });
    await expectVisibleKeyboardFocus(page, tab);
    await expectFocusNotClipped(tab);

    const nav = page.getByRole("button", { name: "Users" });
    await expectVisibleKeyboardFocus(page, nav);
    await expectFocusNotClipped(nav);

    const upload = page.getByRole("button", { name: "Choose file" });
    await expectVisibleKeyboardFocus(page, upload);
    await expectFocusNotClipped(upload);
  });

  test("DataTable sort buttons and clickable rows show visible, unclipped focus indicators", async ({
    page,
  }) => {
    await gotoFixture(page, "data-table-full");

    const roleSort = page.getByRole("button", { name: "Role", exact: true });
    await expectVisibleKeyboardFocus(page, roleSort);
    await expectFocusNotClipped(roleSort);

    const firstRow = page.locator("tbody tr").first();
    await expectVisibleKeyboardFocus(page, firstRow);
    await expectFocusNotClipped(firstRow);

    const lastRow = page.locator("tbody tr").last();
    await expectVisibleKeyboardFocus(page, lastRow);
    await expectFocusNotClipped(lastRow);
  });

  test("focus remains visible and on the last row near the table boundary", async ({
    page,
  }) => {
    await gotoFixture(page, "data-table-full");

    const lastRow = page.locator("tbody tr").last();
    await expectVisibleKeyboardFocus(page, lastRow);
    await expectFocusNotClipped(lastRow);
    await page.keyboard.press("Enter");
    await expect(lastRow).toBeFocused();
  });
});
