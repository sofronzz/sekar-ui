import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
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
import { CommandPalette } from "../../react/src/components/command-palette/command-palette";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../../react/src/components/resizable/resizable";
import { TreeView } from "../../react/src/components/tree-view/tree-view";
import { checkA11y, expectNoA11yViolations, renderAndCheckA11y } from "./test-utils/a11y";

describe("Phase 7 components accessibility", () => {
  it("passes axe for the new components", async () => {
    const { a11y } = await renderAndCheckA11y(
      <div>
        <Avatar name="Sekar Putra" status="online" />
        <AvatarGroup max={2}>
          <Avatar name="Ani One" />
          <Avatar name="Budi Two" />
          <Avatar name="Citra Three" />
        </AvatarGroup>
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
        </Breadcrumb>
        <RadioGroup defaultValue="a" aria-label="Plan">
          <div>
            <RadioGroupItem value="a" id="a11y-plan-a" />
            <label htmlFor="a11y-plan-a">Basic</label>
          </div>
          <div>
            <RadioGroupItem value="b" id="a11y-plan-b" />
            <label htmlFor="a11y-plan-b">Pro</label>
          </div>
        </RadioGroup>
        <Slider defaultValue={[30]} max={100} aria-label="Volume" />
        <Popover>
          <PopoverTrigger>Open popover</PopoverTrigger>
          <PopoverContent>Popover body</PopoverContent>
        </Popover>
        <HoverCard>
          <HoverCardTrigger href="/profile">@sekar</HoverCardTrigger>
          <HoverCardContent>Hover card body</HoverCardContent>
        </HoverCard>
        <ScrollArea className="h-32">
          <div>Scrollable content</div>
        </ScrollArea>
        <ContextMenu>
          <ContextMenuTrigger>
            <div>Context target</div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Calendar defaultMonth="2024-01-01" ariaLabel="Choose date" />
        <DateRangePicker />
        <ResizablePanelGroup>
          <ResizablePanel defaultSize={50}>Left</ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50}>Right</ResizablePanel>
        </ResizablePanelGroup>
        <TreeView
          items={[
            {
              id: "a",
              label: "Folder A",
              children: [{ id: "a1", label: "File A1" }],
            },
          ]}
          defaultExpandedIds={["a"]}
        />
      </div>,
    );
    expectNoA11yViolations(a11y);
  });

  it("passes axe for an open command palette", async () => {
    render(
      <CommandPalette
        open
        onOpenChange={() => {}}
        items={[
          { id: "one", label: "First command", group: "General" },
          { id: "two", label: "Second command", group: "General" },
        ]}
      />,
    );
    const result = await checkA11y(document.body);
    expect(result.violations).toEqual([]);
  });
});
