import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NavigationItem } from "../../react/src/components/navigation-item/navigation-item";

describe("NavigationItem", () => {
  it("renders its label and active state", () => {
    render(<NavigationItem label="Users" active />);

    const item = screen.getByRole("button", { name: "Users" });
    expect(item).toBeInTheDocument();
    expect(item).toHaveAttribute("aria-current", "page");
    expect(item).toHaveAttribute("data-state", "active");
  });

  it("is keyboard-focusable with a focus-visible ring and keeps click behavior", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<NavigationItem label="Users" onClick={handleClick} />);
    const item = screen.getByRole("button", { name: "Users" });

    await user.tab();

    expect(item).toHaveFocus();
    expect(item).toHaveClass("focus-visible:ring-2");
    expect(item).toHaveClass("focus-visible:ring-accent-strong");
    expect(item).toHaveClass("focus-visible:ring-offset-2");
    expect(item).toHaveClass("focus-visible:ring-offset-surface");

    await user.keyboard("{Enter}");
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not become interactive or focusable when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <>
        <NavigationItem label="Disabled" disabled onClick={handleClick} />
        <NavigationItem label="Enabled" />
      </>,
    );
    const disabled = screen.getByRole("button", { name: "Disabled" });

    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(handleClick).not.toHaveBeenCalled();

    await user.tab();
    expect(screen.getByRole("button", { name: "Enabled" })).toHaveFocus();
    expect(disabled).not.toHaveFocus();
  });
});
