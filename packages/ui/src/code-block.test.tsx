import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CodeBlock } from "../../react/src/components/code-block/code-block";

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("CodeBlock", () => {
  it("renders its code, language label, and copy button", () => {
    render(<CodeBlock code="const answer = 42;" lang="ts" />);

    expect(screen.getByText("ts")).toBeInTheDocument();
    expect(screen.getByText("const answer = 42;")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy to clipboard" }),
    ).toBeInTheDocument();
  });

  it("makes the panel copy button keyboard-focusable with a focus-visible ring", async () => {
    const user = userEvent.setup();

    render(<CodeBlock code="const answer = 42;" />);
    const button = screen.getByRole("button", { name: "Copy to clipboard" });

    await user.tab();

    expect(button).toHaveFocus();
    expect(button).toHaveClass("focus-visible:ring-2");
    expect(button).toHaveClass("focus-visible:ring-accent-strong");
    expect(button).toHaveClass("focus-visible:ring-offset-2");
    expect(button).toHaveClass("focus-visible:ring-offset-surface");
  });

  it("gives the flat variant copy button the same focus-visible ring", async () => {
    const user = userEvent.setup();

    render(<CodeBlock code="const answer = 42;" variant="flat" />);
    const button = screen.getByRole("button", { name: "Copy to clipboard" });

    await user.tab();

    expect(button).toHaveFocus();
    expect(button).toHaveClass("focus-visible:ring-2");
    expect(button).toHaveClass("focus-visible:ring-accent-strong");
    expect(button).toHaveClass("focus-visible:ring-offset-2");
    expect(button).toHaveClass("focus-visible:ring-offset-surface");
  });

  it("keeps the copy interaction behavior", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockResolvedValue(undefined);
    stubClipboard(writeText);

    render(<CodeBlock code="const answer = 42;" />);
    await user.click(screen.getByRole("button", { name: "Copy to clipboard" }));

    expect(writeText).toHaveBeenCalledWith("const answer = 42;");
    expect(await screen.findByText("Copied!")).toBeInTheDocument();
  });
});
