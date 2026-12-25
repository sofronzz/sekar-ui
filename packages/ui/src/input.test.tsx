import { describe, expect, it, vi } from "vitest";
import type { ChangeEventHandler } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "../../react/src/components/input/input";

describe("Input", () => {
  it("renders correctly", () => {
    render(<Input aria-label="Email" placeholder="you@example.com" />);

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", "you@example.com");
    expect(input).toHaveValue("");
  });

  it("accepts user input", async () => {
    const user = userEvent.setup();

    render(<Input aria-label="Name" />);
    const input = screen.getByRole("textbox", { name: "Name" });

    await user.type(input, "Sekar");

    expect(input).toHaveValue("Sekar");
  });

  it("calls onChange with the expected value", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn<ChangeEventHandler<HTMLInputElement>>();

    render(<Input aria-label="Email" onChange={handleChange} />);
    await user.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");

    expect(handleChange).toHaveBeenCalled();
    const lastEvent = handleChange.mock.calls.at(-1)?.[0];
    expect(lastEvent?.target.value).toBe("a@b.co");
  });

  it("supports the disabled state", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn<ChangeEventHandler<HTMLInputElement>>();

    render(<Input aria-label="Email" disabled onChange={handleChange} />);
    const input = screen.getByRole("textbox", { name: "Email" });

    expect(input).toBeDisabled();
    await user.type(input, "locked");
    expect(input).toHaveValue("");
    expect(handleChange).not.toHaveBeenCalled();
  });
});
