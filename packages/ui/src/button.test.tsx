import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../../react/src/components/button/button";

describe("Button", () => {
  it("renders its label", () => {
    render(<Button>Save changes</Button>);

    expect(
      screen.getByRole("button", { name: "Save changes" }),
    ).toBeInTheDocument();
  });

  it("supports the disabled state", () => {
    render(<Button disabled>Save</Button>);

    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("calls the click handler when activated", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Add item</Button>);
    await user.click(screen.getByRole("button", { name: "Add item" }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not call the click handler when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button disabled onClick={handleClick}>
        Add item
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "Add item" }));

    expect(handleClick).not.toHaveBeenCalled();
  });
});
