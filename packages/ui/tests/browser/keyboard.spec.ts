import { expect, test } from "@playwright/test";
import { focusByKeyboard, gotoFixture } from "./helpers";

test.describe("keyboard accessibility", () => {
  test("reaches and activates Button, Input, Checkbox, Tabs, and NavigationItem", async ({
    page,
  }) => {
    await gotoFixture(page, "components");

    const save = page.getByRole("button", { name: "Save changes" });
    await focusByKeyboard(page, save);
    await expect(save).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("button-clicks")).toHaveText("1");
    await expect(save).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.getByTestId("button-clicks")).toHaveText("2");

    const input = page.getByRole("textbox", { name: "Email" });
    await focusByKeyboard(page, input);
    await expect(input).toBeFocused();
    await page.keyboard.type("alice@example.com");
    await expect(input).toHaveValue("alice@example.com");
    await expect(page.getByTestId("input-value")).toHaveText(
      "alice@example.com",
    );

    const checkbox = page.getByRole("checkbox", { name: "Accept terms" });
    await focusByKeyboard(page, checkbox);
    await expect(checkbox).toBeFocused();
    await page.keyboard.press("Space");
    await expect(checkbox).toBeChecked();
    await expect(page.getByTestId("checkbox-state")).toHaveText("true");
    await expect(checkbox).toBeFocused();
    await page.keyboard.press("Space");
    await expect(checkbox).not.toBeChecked();

    const overviewTab = page.getByRole("tab", { name: "Overview" });
    await focusByKeyboard(page, overviewTab);
    await expect(overviewTab).toBeFocused();
    await page.keyboard.press("ArrowRight");
    const activityTab = page.getByRole("tab", { name: "Activity" });
    await expect(activityTab).toBeFocused();
    await expect(activityTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toHaveText("Activity panel");

    const users = page.getByRole("button", { name: "Users" });
    await focusByKeyboard(page, users);
    await expect(users).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("navigation-clicks")).toHaveText("1");
    await page.keyboard.press("Space");
    await expect(page.getByTestId("navigation-clicks")).toHaveText("2");
  });

  test("FileUpload upload control activates the file chooser with Enter and Space", async ({
    page,
  }) => {
    await gotoFixture(page, "file-upload");
    const upload = page.getByRole("button", { name: "Choose file" });
    await focusByKeyboard(page, upload);
    await expect(upload).toBeFocused();

    const enterChooser = page.waitForEvent("filechooser");
    await page.keyboard.press("Enter");
    const chooserFromEnter = await enterChooser;
    await chooserFromEnter.setFiles([]);
    await expect(upload).toBeFocused();

    const spaceChooser = page.waitForEvent("filechooser");
    await page.keyboard.press("Space");
    const chooserFromSpace = await spaceChooser;
    await chooserFromSpace.setFiles([]);
    await expect(upload).toBeFocused();
  });

  test("DataTable sorting works with Enter and Space and keeps aria-sort in sync", async ({
    page,
  }) => {
    await gotoFixture(page, "data-table-full");
    const nameHeader = page.getByRole("columnheader", { name: "Name" });
    const nameSort = page.getByRole("button", { name: "Name", exact: true });

    await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
    await focusByKeyboard(page, nameSort);
    await expect(nameSort).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(nameHeader).toHaveAttribute("aria-sort", "descending");
    await expect(nameSort).toBeFocused();
    await expect(page.locator("tbody tr").first()).toContainText("George Hall");

    await page.keyboard.press("Space");
    await expect(nameHeader).toHaveAttribute("aria-sort", "none");
    await expect(nameSort).toBeFocused();
  });

  test("clickable DataTable rows activate with Enter and Space", async ({
    page,
  }) => {
    await gotoFixture(page, "data-table-full");
    const firstRow = page.locator("tbody tr").first();
    await focusByKeyboard(page, firstRow);
    await expect(firstRow).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(page.getByTestId("row-click-output")).toHaveText(
      "Alice Johnson",
    );
    await expect(firstRow).toBeFocused();

    await page.keyboard.press("Space");
    await expect(page.getByTestId("row-click-output")).toHaveText(
      "Alice Johnson,Alice Johnson",
    );
  });

  test("nested buttons and links do not trigger DataTable row clicks", async ({
    page,
  }) => {
    await gotoFixture(page, "data-table-full");

    const editAlice = page.getByRole("button", {
      name: "Edit Alice Johnson",
    });
    await focusByKeyboard(page, editAlice);
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("nested-click-output")).toHaveText(
      "button:Alice Johnson",
    );
    await expect(page.getByTestId("row-click-output")).toHaveText("");

    const viewAlice = page.getByRole("link", { name: "View Alice Johnson" });
    await focusByKeyboard(page, viewAlice);
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("nested-click-output")).toHaveText(
      "button:Alice Johnson,link:Alice Johnson",
    );
    await expect(page.getByTestId("row-click-output")).toHaveText("");
  });

  test("DataTable row selection works with keyboard", async ({ page }) => {
    await gotoFixture(page, "data-table-full");

    const selectAll = page.getByRole("checkbox", {
      name: "Pilih semua baris di halaman ini",
    });
    await focusByKeyboard(page, selectAll);
    await page.keyboard.press("Space");
    await expect(selectAll).toBeChecked();
    await expect(page.getByTestId("selection-output")).toHaveText(
      "Alice Johnson,Bob Smith,Charlie Brown",
    );
    await expect(selectAll).toBeFocused();
    await page.keyboard.press("Space");
    await expect(selectAll).not.toBeChecked();

    const aliceCheckbox = page.getByRole("checkbox", {
      name: "Pilih baris: Alice Johnson",
    });
    await focusByKeyboard(page, aliceCheckbox);
    await page.keyboard.press("Space");
    await expect(aliceCheckbox).toBeChecked();
    await expect(page.getByTestId("selection-output")).toHaveText(
      "Alice Johnson",
    );
    await expect(page.getByTestId("row-click-output")).toHaveText("");
  });
});
