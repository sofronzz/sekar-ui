import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "../../react/src/components/checkbox/checkbox";

describe("Checkbox", () => {
  it("renders with its accessible label", () => {
    render(<Checkbox aria-label="Accept terms" />);

    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(checkbox).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();
  });

  it("changes its checked state through user interaction", async () => {
    const user = userEvent.setup();

    render(<Checkbox aria-label="Accept terms" />);
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });

    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("calls onCheckedChange with the expected boolean value", async () => {
    const user = userEvent.setup();
    const handleCheckedChange = vi.fn<(checked: boolean) => void>();

    render(
      <Checkbox
        aria-label="Accept terms"
        onCheckedChange={handleCheckedChange}
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });

    await user.click(checkbox);
    expect(handleCheckedChange).toHaveBeenLastCalledWith(true);

    await user.click(checkbox);
    expect(handleCheckedChange).toHaveBeenLastCalledWith(false);
    expect(handleCheckedChange).toHaveBeenCalledTimes(2);
  });

  it("supports the disabled state", async () => {
    const user = userEvent.setup();
    const handleCheckedChange = vi.fn<(checked: boolean) => void>();

    render(
      <Checkbox
        aria-label="Accept terms"
        disabled
        onCheckedChange={handleCheckedChange}
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });

    expect(checkbox).toBeDisabled();
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(handleCheckedChange).not.toHaveBeenCalled();
  });
});
