import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  ToastProvider,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from "../../react/src/index";
import { checkA11y, expectNoA11yViolations } from "./test-utils/a11y";

async function auditDocument() {
  // The test harness has no page landmark; portals are audited directly.
  const result = await checkA11y(document.body, {
    rules: { region: { enabled: false } },
  });
  expectNoA11yViolations(result);
}

function ToastTrigger() {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() => toast({ title: "Saved", description: "All good", duration: 5000 })}
    >
      Show toast
    </button>
  );
}

describe("Overlay accessibility (open states)", () => {
  it("passes axe for an open Dialog", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog title</DialogTitle>
          <DialogDescription>Dialog description</DialogDescription>
          <p>Dialog body</p>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Open dialog" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open Sheet", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>Open sheet</SheetTrigger>
        <SheetContent>
          <SheetTitle>Sheet title</SheetTitle>
          <SheetDescription>Sheet description</SheetDescription>
          <p>Sheet body</p>
        </SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole("button", { name: "Open sheet" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open DropdownMenu", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Copy</DropdownMenuItem>
          <DropdownMenuItem>Paste</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open Tooltip", async () => {
    render(
      <Tooltip open>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>Tooltip text</TooltipContent>
      </Tooltip>,
    );
    expect(await screen.findByText("Tooltip text")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open ContextMenu", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>
          <div>Context target</div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText("Context target"));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open Menubar", async () => {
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
    await user.click(screen.getByRole("menuitem", { name: "File" }));
    expect(await screen.findByRole("menuitem", { name: "New" })).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open Popover", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverContent aria-label="Details">Popover body</PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Open popover" }));
    expect(await screen.findByText("Popover body")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for an open HoverCard", async () => {
    const user = userEvent.setup();
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="/profile">@sekar</HoverCardTrigger>
        <HoverCardContent>Profile details</HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByRole("link", { name: "@sekar" }));
    expect(await screen.findByText("Profile details")).toBeInTheDocument();
    await auditDocument();
  });

  it("passes axe for a visible toast", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Show toast" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    await auditDocument();
  });
});
