import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../react/src/components/tabs/tabs";

function Example() {
  return (
    <Tabs defaultValue="one">
      <TabsList>
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
        <TabsTrigger value="three" disabled>
          Three
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">First panel</TabsContent>
      <TabsContent value="two">Second panel</TabsContent>
      <TabsContent value="three">Third panel</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("renders the active tab and its panel", () => {
    render(<Example />);

    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
  });

  it("focuses the active tab with a focus-visible ring", async () => {
    const user = userEvent.setup();

    render(<Example />);
    const tab = screen.getByRole("tab", { name: "One" });

    await user.tab();

    expect(tab).toHaveFocus();
    expect(tab).toHaveClass("focus-visible:ring-2");
    expect(tab).toHaveClass("focus-visible:ring-accent-strong");
    expect(tab).toHaveClass("focus-visible:ring-offset-2");
    expect(tab).toHaveClass("focus-visible:ring-offset-surface");
  });

  it("moves focus and changes the active tab with arrow keys", async () => {
    const user = userEvent.setup();

    render(<Example />);
    await user.tab();
    await user.keyboard("{ArrowRight}");

    const two = screen.getByRole("tab", { name: "Two" });
    expect(two).toHaveFocus();
    expect(two).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second panel");
  });

  it("skips disabled tabs during keyboard navigation", async () => {
    const user = userEvent.setup();

    render(<Example />);
    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");

    // "Three" is disabled, so navigation wraps back to the first tab.
    expect(screen.getByRole("tab", { name: "One" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Three" })).toBeDisabled();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
  });

  it("gives the focusable tab panel a focus-visible ring", async () => {
    const user = userEvent.setup();

    render(<Example />);
    await user.tab();
    await user.tab();

    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveFocus();
    expect(panel).toHaveClass("focus-visible:ring-2");
    expect(panel).toHaveClass("focus-visible:ring-accent-strong");
    expect(panel).toHaveClass("focus-visible:ring-offset-2");
    expect(panel).toHaveClass("focus-visible:ring-offset-surface");
  });
});
