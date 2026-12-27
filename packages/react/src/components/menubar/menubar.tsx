"use client";

import * as React from "react";
import * as MenubarPrimitive from "@radix-ui/react-menubar";
import { cn } from "../../lib/cn";

/** Menubar root (a horizontal row of menus). */
const MenubarImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Root
    ref={ref}
    data-slot="menubar"
    className={cn(
      "k-panel inline-flex h-10 items-center gap-0.5 rounded-md px-1.5",
      className,
    )}
    {...props}
  />
));
export const Menubar = /* @__PURE__ */ Object.assign(MenubarImpl, { displayName: "Menubar" });


/** One menu within the menubar. */
export const MenubarMenu: typeof MenubarPrimitive.Menu = /* @__PURE__ */ MenubarPrimitive.Menu;

/** Menu trigger button. */
const MenubarTriggerImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Trigger
    ref={ref}
    data-slot="menubar-trigger"
    className={cn(
      "inline-flex select-none items-center rounded-sm px-2.5 py-1.5 font-display text-sm font-semibold text-content outline-none transition-colors hover:bg-surface-alt focus:bg-surface-alt data-[state=open]:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  />
));
export const MenubarTrigger = /* @__PURE__ */ Object.assign(MenubarTriggerImpl, { displayName: "MenubarTrigger" });


/** Group of items. */
export const MenubarGroup: typeof MenubarPrimitive.Group = /* @__PURE__ */ MenubarPrimitive.Group;

/** Portal for menu content. */
export const MenubarPortal: typeof MenubarPrimitive.Portal = /* @__PURE__ */ MenubarPrimitive.Portal;

/** Submenu root. */
export const MenubarSub: typeof MenubarPrimitive.Sub = /* @__PURE__ */ MenubarPrimitive.Sub;

/** Radio group inside a menu. */
export const MenubarRadioGroup: typeof MenubarPrimitive.RadioGroup = /* @__PURE__ */ MenubarPrimitive.RadioGroup;

/** Item that opens a nested submenu. */
const MenubarSubTriggerImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubTrigger> & { inset?: boolean }
>(({ className, inset, children, ...props }, ref) => (
  <MenubarPrimitive.SubTrigger
    ref={ref}
    data-slot="menubar-sub-trigger"
    className={cn(
      "flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-2 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[state=open]:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props}
  >
    {children}
    <span aria-hidden className="ml-auto text-content-muted">
      ▸
    </span>
  </MenubarPrimitive.SubTrigger>
));
export const MenubarSubTrigger = /* @__PURE__ */ Object.assign(MenubarSubTriggerImpl, { displayName: "MenubarSubTrigger" });


/** Submenu content panel. */
const MenubarSubContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Portal>
    <MenubarPrimitive.SubContent
      ref={ref}
      data-slot="menubar-sub-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] min-w-40 overflow-hidden rounded-md p-1.5 text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </MenubarPrimitive.Portal>
));
export const MenubarSubContent = /* @__PURE__ */ Object.assign(MenubarSubContentImpl, { displayName: "MenubarSubContent" });


/** Radio item (use inside `MenubarRadioGroup`). */
const MenubarRadioItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <MenubarPrimitive.RadioItem
    ref={ref}
    data-slot="menubar-radio-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-8 pr-2.5 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 inline-flex h-4 w-4 items-center justify-center">
      <MenubarPrimitive.ItemIndicator>
        <span aria-hidden className="block h-2 w-2 rounded-full bg-accent" />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.RadioItem>
));
export const MenubarRadioItem = /* @__PURE__ */ Object.assign(MenubarRadioItemImpl, { displayName: "MenubarRadioItem" });


/** Checkbox item. */
const MenubarCheckboxItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.CheckboxItem>
>(({ className, children, ...props }, ref) => (
  <MenubarPrimitive.CheckboxItem
    ref={ref}
    data-slot="menubar-checkbox-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-8 pr-2.5 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 inline-flex h-4 w-4 items-center justify-center">
      <MenubarPrimitive.ItemIndicator>
        <span aria-hidden className="text-xs">✓</span>
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.CheckboxItem>
));
export const MenubarCheckboxItem = /* @__PURE__ */ Object.assign(MenubarCheckboxItemImpl, { displayName: "MenubarCheckboxItem" });


/** Indicator renderer for custom control compositions. */
export const MenubarItemIndicator: typeof MenubarPrimitive.ItemIndicator = /* @__PURE__ */ MenubarPrimitive.ItemIndicator;

/** Menu content panel. */
const MenubarContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Content>
>(({ className, align = "start", alignOffset = -4, sideOffset = 6, ...props }, ref) => (
  <MenubarPrimitive.Portal>
    <MenubarPrimitive.Content
      ref={ref}
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      data-slot="menubar-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] min-w-44 overflow-hidden rounded-md p-1.5 text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </MenubarPrimitive.Portal>
));
export const MenubarContent = /* @__PURE__ */ Object.assign(MenubarContentImpl, { displayName: "MenubarContent" });


/** Menu item. */
const MenubarItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Item
    ref={ref}
    data-slot="menubar-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-2 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
export const MenubarItem = /* @__PURE__ */ Object.assign(MenubarItemImpl, { displayName: "MenubarItem" });


/** Group label. */
const MenubarLabelImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Label> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Label
    ref={ref}
    data-slot="menubar-label"
    className={cn(
      "px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
export const MenubarLabel = /* @__PURE__ */ Object.assign(MenubarLabelImpl, { displayName: "MenubarLabel" });


/** Separator between menu sections. */
const MenubarSeparatorImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof MenubarPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Separator
    ref={ref}
    data-slot="menubar-separator"
    className={cn("-mx-1.5 my-1 h-px bg-border", className)}
    {...props}
  />
));
export const MenubarSeparator = /* @__PURE__ */ Object.assign(MenubarSeparatorImpl, { displayName: "MenubarSeparator" });


/** Shortcut hint text aligned to the right of an item. */
export function MenubarShortcut({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden
      className={cn("ml-auto text-[11px] tracking-widest text-content-muted", className)}
      {...props}
    />
  );
}
