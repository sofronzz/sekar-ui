import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { Avatar, AvatarGroup } from "../../react/src/components/avatar/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../react/src/components/breadcrumb/breadcrumb";
import { RadioGroup, RadioGroupItem } from "../../react/src/components/radio-group/radio-group";
import { Slider } from "../../react/src/components/slider/slider";
import { Popover, PopoverContent, PopoverTrigger } from "../../react/src/components/popover/popover";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../react/src/components/hover-card/hover-card";
import { ScrollArea } from "../../react/src/components/scroll-area/scroll-area";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../../react/src/components/context-menu/context-menu";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "../../react/src/components/menubar/menubar";
import { Calendar } from "../../react/src/components/calendar/calendar";
import { DateRangePicker } from "../../react/src/components/date-range-picker/date-range-picker";
import { CommandPalette, type CommandPaletteItem } from "../../react/src/components/command-palette/command-palette";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../../react/src/components/resizable/resizable";
import { TreeView } from "../../react/src/components/tree-view/tree-view";
import { SekarLocaleProvider } from "../../react/src/localization";

describe("Avatar", () => {
  it("renders an image with alt text", () => {
    render(<Avatar src="https://example.com/a.png" alt="Sekar Putra" />);
    const img = screen.getByRole("img", { name: "Sekar Putra" });
    expect(img).toHaveAttribute("src", "https://example.com/a.png");
  });

  it("falls back to initials when there is no image", () => {
    render(<Avatar name="Sekar Putra" />);
    expect(screen.getByRole("img", { name: "Sekar Putra" })).toBeInTheDocument();
    expect(screen.getByText("SP")).toBeInTheDocument();
  });

  it("falls back to initials when the image fails to load", () => {
    render(<Avatar src="https://example.com/broken.png" name="Dewi Lestari" />);
    fireEvent.error(screen.getByRole("img", { name: "Dewi Lestari" }));
    expect(screen.getByText("DL")).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Dewi Lestari" })).toBeInTheDocument();
  });

  it("collapses overflow in AvatarGroup", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="Ani One" />
        <Avatar name="Budi Two" />
        <Avatar name="Citra Three" />
        <Avatar name="Dedi Four" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("img", { name: "Ani One" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Budi Two" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Citra Three" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "+2 more" })).toBeInTheDocument();
  });
});

describe("Breadcrumb", () => {
  it("renders navigation with current page and hidden separators", () => {
    const { container } = render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    const current = screen.getByText("Dashboard");
    expect(current).toHaveAttribute("aria-current", "page");
    const separator = container.querySelector('[data-slot="breadcrumb-separator"]');
    expect(separator).toHaveAttribute("aria-hidden", "true");
  });

  it("supports asChild for router links", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <a href="/projects">Projects</a>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "/projects");
    expect(link).toHaveAttribute("data-slot", "breadcrumb-link");
  });
});

describe("RadioGroup", () => {
  it("supports arrow-key navigation and reports changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup defaultValue="a" onValueChange={onValueChange} aria-label="Plan">
        <div>
          <RadioGroupItem value="a" id="plan-a" />
          <label htmlFor="plan-a">Basic</label>
        </div>
        <div>
          <RadioGroupItem value="b" id="plan-b" />
          <label htmlFor="plan-b">Pro</label>
        </div>
      </RadioGroup>,
    );

    const basic = screen.getByRole("radio", { name: "Basic" });
    const pro = screen.getByRole("radio", { name: "Pro" });
    expect(basic).toHaveAttribute("aria-checked", "true");

    basic.focus();
    await user.keyboard("{ArrowDown}");
    expect(pro).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenCalledWith("b");
  });
});

describe("Slider", () => {
  it("moves the thumb with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Slider defaultValue={[20]} max={100} step={10} aria-label="Volume" />);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuenow", "20");
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "30");
  });

  it("renders two thumbs for a range value", () => {
    render(<Slider defaultValue={[10, 90]} max={100} aria-label="Price" />);
    expect(screen.getAllByRole("slider")).toHaveLength(2);
  });
});

describe("Popover", () => {
  it("opens on click, closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Panel content</PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(await screen.findByText("Panel content")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByText("Panel content")).not.toBeInTheDocument(),
    );
  });
});

describe("HoverCard", () => {
  it("opens on hover and exposes its content", async () => {
    const user = userEvent.setup();
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="/profile">@sekar</HoverCardTrigger>
        <HoverCardContent>Profile details</HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByRole("link", { name: "@sekar" }));
    expect(await screen.findByText("Profile details")).toBeInTheDocument();
  });
});

describe("ScrollArea", () => {
  it("renders a scrollable viewport with content", () => {
    const { container } = render(
      <ScrollArea className="h-40">
        <div>Scrollable content</div>
      </ScrollArea>,
    );
    expect(container.querySelector('[data-slot="scroll-area"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="scroll-area-viewport"]')).not.toBeNull();
    expect(screen.getByText("Scrollable content")).toBeInTheDocument();
  });
});

describe("ContextMenu", () => {
  it("opens on contextmenu and invokes item actions", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger>
          <div>Right click target</div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onSelect}>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText("Right click target"));
    const item = await screen.findByRole("menuitem", { name: "Copy" });
    await user.click(item);
    expect(onSelect).toHaveBeenCalled();
  });
});

describe("Menubar", () => {
  it("opens a menu and renders its items", async () => {
    const user = userEvent.setup();
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );
    const trigger = screen.getByRole("menuitem", { name: "File" });
    await user.click(trigger);
    expect(await screen.findByRole("menuitem", { name: "New" })).toBeInTheDocument();
  });
});

describe("Calendar (DateCalendar)", () => {
  it("renders a month grid and navigates days with the keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Calendar defaultMonth="2024-01-01" onChange={onChange} />);

    expect(screen.getByText("January 2024")).toBeInTheDocument();
    const day1 = screen.getByRole("button", { name: "1 January 2024" });
    expect(day1).toHaveAttribute("tabindex", "0");

    day1.focus();
    await user.keyboard("{ArrowRight}");
    const day2 = screen.getByRole("button", { name: "2 January 2024" });
    expect(day2).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("2024-01-02");
  });

  it("uses localized month and weekday names", () => {
    render(
      <SekarLocaleProvider locale="id-ID">
        <Calendar defaultMonth="2024-01-01" />
      </SekarLocaleProvider>,
    );
    expect(screen.getByText("Januari 2024")).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").some((node) => node.textContent === "Sen")).toBe(true);
  });

  it("disables days outside min/max and navigates months", async () => {
    const user = userEvent.setup();
    render(<Calendar defaultMonth="2024-01-01" min="2024-01-10" max="2024-01-20" />);
    expect(screen.getByRole("button", { name: "5 January 2024" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "15 January 2024" })).not.toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("February 2024")).toBeInTheDocument();
  });
});

describe("DateRangePicker", () => {
  it("selects start and end dates across calendars", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <DateRangePicker defaultValue={{ start: "2024-01-10" }} onChange={onChange} />,
    );

    await user.click(
      container.querySelector<HTMLButtonElement>('[data-slot="date-range-picker-trigger"]')!,
    );
    const day15 = await screen.findByRole("button", { name: "15 January 2024" });
    await user.click(day15);
    expect(onChange).toHaveBeenCalledWith({ start: "2024-01-10", end: "2024-01-15" });
  });

  it("normalizes a reversed selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <DateRangePicker defaultValue={{ start: "2024-01-20" }} onChange={onChange} />,
    );

    await user.click(
      container.querySelector<HTMLButtonElement>('[data-slot="date-range-picker-trigger"]')!,
    );
    await user.click(await screen.findByRole("button", { name: "5 January 2024" }));
    expect(onChange).toHaveBeenCalledWith({ start: "2024-01-05", end: "2024-01-20" });
  });
});

const COMMANDS: CommandPaletteItem[] = [
  { id: "save", label: "Save file", group: "File", shortcut: "⌘S" },
  { id: "new", label: "New project", group: "File" },
  { id: "settings", label: "Open settings", group: "App", keywords: ["preferences"] },
];

function PaletteHarness({ onSelect }: { onSelect: (item: CommandPaletteItem) => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open palette
      </button>
      <CommandPalette open={open} onOpenChange={setOpen} items={COMMANDS} onSelect={onSelect} />
    </>
  );
}

describe("CommandPalette", () => {
  it("filters commands, selects with Enter and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PaletteHarness onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "Open palette" }));
    const input = await screen.findByRole("combobox");
    await user.type(input, "save");

    expect(screen.getByRole("option", { name: /Save file/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /New project/ })).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "save" }));
    await waitFor(() => expect(screen.queryByRole("combobox")).not.toBeInTheDocument());
  });

  it("shows an empty state and supports arrow navigation", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PaletteHarness onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "Open palette" }));
    const input = await screen.findByRole("combobox");

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "new" }));

    await user.click(screen.getByRole("button", { name: "Open palette" }));
    const reopened = await screen.findByRole("combobox");
    await user.type(reopened, "zzzz");
    expect(screen.getByRole("status")).toHaveTextContent("No commands found");
  });
});

describe("Resizable", () => {
  it("resizes adjacent panels with the keyboard and reports layout", async () => {
    const user = userEvent.setup();
    const onLayout = vi.fn();
    render(
      <ResizablePanelGroup onLayout={onLayout}>
        <ResizablePanel defaultSize={50}>Left</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50}>Right</ResizablePanel>
      </ResizablePanelGroup>,
    );

    const handle = screen.getByRole("separator", { name: "Resize panels" });
    expect(handle).toHaveAttribute("aria-valuenow", "50");
    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(handle).toHaveAttribute("aria-valuenow", "55");
    expect(onLayout).toHaveBeenLastCalledWith([55, 45]);
  });

  it("respects panel min and max sizes", async () => {
    const user = userEvent.setup();
    render(
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={50} minSize={45} maxSize={55}>
          Left
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50} minSize={45} maxSize={55}>
          Right
        </ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = screen.getByRole("separator");
    handle.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(handle).toHaveAttribute("aria-valuenow", "55");
  });
});

const TREE_ITEMS = [
  {
    id: "a",
    label: "Folder A",
    children: [
      { id: "a1", label: "File A1" },
      { id: "a2", label: "File A2" },
    ],
  },
  { id: "b", label: "Folder B" },
];

describe("TreeView", () => {
  it("expands, collapses and selects with the keyboard", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onExpandedChange = vi.fn();
    render(
      <TreeView
        items={TREE_ITEMS}
        defaultExpandedIds={[]}
        onExpandedChange={onExpandedChange}
        onSelect={onSelect}
        ariaLabel="Files"
      />,
    );

    const rootA = screen.getByRole("treeitem", { name: "Folder A" });
    expect(rootA).toHaveAttribute("aria-expanded", "false");
    expect(rootA).toHaveAttribute("aria-selected", "false");
    expect(rootA).toHaveAttribute("tabindex", "0");

    rootA.focus();
    await user.keyboard("{ArrowRight}");
    expect(rootA).toHaveAttribute("aria-expanded", "true");
    expect(onExpandedChange).toHaveBeenCalledWith(["a"]);

    const childA1 = screen.getByRole("treeitem", { name: "File A1" });
    expect(childA1).toHaveAttribute("aria-level", "2");

    await user.keyboard("{ArrowDown}");
    expect(childA1).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("a1", expect.objectContaining({ id: "a1" }));

    await user.keyboard("{ArrowLeft}");
    expect(rootA).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(rootA).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("treeitem", { name: "File A1" })).not.toBeInTheDocument();
  });

  it("supports Home/End and click selection", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <TreeView
        items={TREE_ITEMS}
        defaultExpandedIds={["a"]}
        onSelect={onSelect}
        ariaLabel="Files"
      />,
    );

    const rootA = screen.getByRole("treeitem", { name: "Folder A" });
    rootA.focus();
    await user.keyboard("{End}");
    const folderB = screen.getByRole("treeitem", { name: "Folder B" });
    expect(folderB).toHaveFocus();
    await user.keyboard("{Home}");
    expect(rootA).toHaveFocus();

    await user.click(screen.getByText("File A2"));
    expect(onSelect).toHaveBeenCalledWith("a2", expect.objectContaining({ id: "a2" }));
  });
});
