import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../react/src/components/tabs/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../react/src/components/tooltip/tooltip";
import { Checkbox } from "../../react/src/components/checkbox/checkbox";
import { Switch } from "../../react/src/components/switch/switch";
import { Pagination } from "../../react/src/components/pagination/pagination";
import { ContentState } from "../../react/src/components/content-state/content-state";
import { MetricCard } from "../../react/src/components/metric-card/metric-card";
import { Alert } from "../../react/src/components/alert/alert";
import { NavigationItem } from "../../react/src/components/navigation-item/navigation-item";
import { Skeleton } from "../../react/src/components/skeleton/skeleton";

describe("Tabs Phase 3", () => {
  it("creates valid ARIA ids for values with spaces and slashes", () => {
    render(
      <Tabs defaultValue="a/b">
        <TabsList>
          <TabsTrigger value="a/b">Slash</TabsTrigger>
          <TabsTrigger value="two words">Words</TabsTrigger>
        </TabsList>
        <TabsContent value="a/b">Slash panel</TabsContent>
      </Tabs>,
    );

    const tab = screen.getByRole("tab", { name: "Slash" });
    const id = tab.getAttribute("id") ?? "";
    expect(id).not.toMatch(/\s|\//);
    expect(tab).toHaveAttribute("aria-controls", screen.getByRole("tabpanel").id);
  });

  it("supports vertical orientation keyboard navigation", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="one" orientation="vertical">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second");
  });

  it("keeps another enabled tab tabbable when the active tab is disabled", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one" disabled>
            One
          </TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </Tabs>,
    );

    await user.tab();
    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
  });

  it("respects defaultPrevented on trigger click", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two" onClick={(event) => event.preventDefault()}>
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </Tabs>,
    );

    await user.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First");
  });

  it("keeps forceMount panels hidden and inert when inactive", () => {
    const { container } = render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two" forceMount>
          <button type="button">Second action</button>
        </TabsContent>
      </Tabs>
    );

    const second = container.querySelector('[role="tabpanel"][hidden]');
    expect(second).not.toBeNull();
    expect(second).toHaveAttribute("inert");
    expect(second).toHaveAttribute("aria-hidden", "true");
  });
});

describe("Tooltip Phase 3", () => {
  it("works standalone without an explicit TooltipProvider", () => {
    expect(() =>
      render(
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">Info</button>
          </TooltipTrigger>
          <TooltipContent>Helpful tip</TooltipContent>
        </Tooltip>,
      ),
    ).not.toThrow();
    expect(screen.getByRole("button", { name: "Info" })).toBeInTheDocument();
  });

  it("shows content when wrapped in TooltipProvider", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button">Info</button>
          </TooltipTrigger>
          <TooltipContent>Helpful tip</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    await user.hover(screen.getByRole("button", { name: "Info" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Helpful tip");
  });
});

describe("Form controls form submission", () => {
  it("submits a Checkbox value only while checked", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Checkbox aria-label="Accept" name="terms" value="yes" required />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Accept" });
    expect(checkbox).toHaveAttribute("aria-required", "true");

    const hidden = container.querySelector('input[name="terms"]');
    expect(hidden).toHaveAttribute("value", "yes");
    expect(hidden).toBeDisabled();

    await user.click(checkbox);
    expect(hidden).not.toBeDisabled();
  });

  it("submits a Switch value only while on", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Switch aria-label="Notifications" name="notify" value="1" defaultChecked />,
    );
    const hidden = container.querySelector('input[name="notify"]');
    expect(hidden).toHaveAttribute("value", "1");
    expect(hidden).not.toBeDisabled();

    await user.click(screen.getByRole("switch", { name: "Notifications" }));
    expect(hidden).toBeDisabled();
  });
});

describe("Pagination Phase 3", () => {
  it("renders a labelled nav landmark with localized labels and aria-current", () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={2}
        totalPages={10}
        onPageChange={onPageChange}
        labels={{ navigation: "Halaman", previous: "Sebelumnya", next: "Berikutnya" }}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Halaman" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    for (const ellipsis of screen.getAllByText("…")) {
      expect(ellipsis).toHaveAttribute("aria-hidden");
    }
  });

  it("handles invalid totalPages without crashing", () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} totalPages={0} onPageChange={onPageChange} />);
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

describe("Feedback helpers Phase 3", () => {
  it("ContentState loading exposes a status role and accepts rich titles", () => {
    render(
      <ContentState
        state="loading"
        title={<strong>Loading data</strong>}
        description={<span>Please wait</span>}
      />,
    );
    const state = screen.getByRole("status");
    expect(state).toHaveTextContent("Loading data");
    expect(screen.getByText("Loading data").tagName).toBe("STRONG");
  });

  it("MetricCard exposes trend direction to screen readers", () => {
    render(<MetricCard label="Revenue" value="100" trend="12%" trendDirection="down" />);
    const badge = screen.getByText("12%").closest('[data-slot="badge"]');
    expect(badge).toHaveTextContent("Down:");
  });

  it("Alert uses status for non-danger variants and alert for danger", () => {
    const { rerender } = render(<Alert variant="info" title="Info" />);
    expect(screen.getByRole("status")).toHaveTextContent("Info");
    rerender(<Alert variant="danger" title="Error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Error");
  });

  it("Alert accepts a custom role override", () => {
    render(<Alert variant="danger" role="note" title="Note" />);
    expect(screen.getByRole("note")).toHaveTextContent("Note");
  });

  it("NavigationItem supports asChild for router links", () => {
    render(
      <NavigationItem asChild label="Users" active>
        <a href="/users">Users</a>
      </NavigationItem>,
    );
    const link = screen.getByRole("link", { name: "Users" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveAttribute("data-slot", "navigation-item");
  });

  it("Skeleton forwards refs", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Skeleton ref={ref} aria-label="Loading" />);
    expect(ref.current).toBeInTheDocument();
  });
});
