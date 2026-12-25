import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RichTextEditor } from "../../react/src/components/rich-text-editor/rich-text-editor";

describe("RichTextEditor", () => {
  it("renders the toolbar and editable textbox", () => {
    render(<RichTextEditor aria-label="Editor" />);

    expect(screen.getByRole("toolbar")).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Editor" }),
    ).toHaveAttribute("aria-multiline", "true");
  });

  it("makes toolbar buttons keyboard-focusable with a focus-visible ring", async () => {
    const user = userEvent.setup();

    render(<RichTextEditor aria-label="Editor" />);
    const bold = screen.getByRole("button", { name: "Bold" });

    await user.tab();

    expect(bold).toHaveFocus();
    expect(bold).toHaveClass("focus-visible:ring-2");
    expect(bold).toHaveClass("focus-visible:ring-accent-strong");
    expect(bold).toHaveClass("focus-visible:ring-offset-2");
    expect(bold).toHaveClass("focus-visible:ring-offset-surface");
  });

  it("keeps disabled controls non-interactive and out of the tab order", async () => {
    const user = userEvent.setup();

    render(<RichTextEditor aria-label="Editor" disabled />);
    const bold = screen.getByRole("button", { name: "Bold" });

    expect(bold).toBeDisabled();
    await user.tab();
    expect(bold).not.toHaveFocus();
  });

  it("hides the toolbar in read-only mode", () => {
    render(<RichTextEditor aria-label="Editor" readOnly />);

    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Editor" }),
    ).toHaveAttribute("aria-readonly", "true");
  });
});
