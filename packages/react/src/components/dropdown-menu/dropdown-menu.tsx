"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { cn } from "../../lib/cn";

export const DropdownMenu = /* @__PURE__ */ DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = /* @__PURE__ */ DropdownMenuPrimitive.Trigger;
export const DropdownMenuGroup = /* @__PURE__ */ DropdownMenuPrimitive.Group;
export const DropdownMenuPortal = /* @__PURE__ */ DropdownMenuPrimitive.Portal;
export const DropdownMenuSub = /* @__PURE__ */ DropdownMenuPrimitive.Sub;
export const DropdownMenuRadioGroup = /* @__PURE__ */ DropdownMenuPrimitive.RadioGroup;

/** Dropdown submenu trigger (opens a nested submenu). */
const DropdownMenuSubTriggerImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & { inset?: boolean }
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    data-slot="dropdown-sub-trigger"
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
  </DropdownMenuPrimitive.SubTrigger>
));
export const DropdownMenuSubTrigger = /* @__PURE__ */ Object.assign(DropdownMenuSubTriggerImpl, { displayName: "DropdownMenuSubTrigger" });


/** Dropdown submenu content. */
const DropdownMenuSubContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.SubContent
      ref={ref}
      data-slot="dropdown-sub-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] min-w-40 overflow-hidden rounded-md p-1.5 text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
));
export const DropdownMenuSubContent = /* @__PURE__ */ Object.assign(DropdownMenuSubContentImpl, { displayName: "DropdownMenuSubContent" });


/** Dropdown radio item (use inside `DropdownMenuRadioGroup`). */
const DropdownMenuRadioItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    data-slot="dropdown-radio-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-8 pr-2.5 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 inline-flex h-4 w-4 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <span aria-hidden className="block h-2 w-2 rounded-full bg-accent" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
));
export const DropdownMenuRadioItem = /* @__PURE__ */ Object.assign(DropdownMenuRadioItemImpl, { displayName: "DropdownMenuRadioItem" });


/** Dropdown checkbox item. */
const DropdownMenuCheckboxItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    data-slot="dropdown-checkbox-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-8 pr-2.5 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 inline-flex h-4 w-4 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <span aria-hidden className="text-xs">✓</span>
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));
export const DropdownMenuCheckboxItem = /* @__PURE__ */ Object.assign(DropdownMenuCheckboxItemImpl, { displayName: "DropdownMenuCheckboxItem" });


/** Item indicator renderer for custom control compositions. */
export const DropdownMenuItemIndicator = /* @__PURE__ */ DropdownMenuPrimitive.ItemIndicator;

/** Dropdown content in the pixel-panel style. */
const DropdownMenuContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      data-slot="dropdown-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] min-w-44 overflow-hidden rounded-md p-1.5 text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
));
export const DropdownMenuContent = /* @__PURE__ */ Object.assign(DropdownMenuContentImpl, { displayName: "DropdownMenuContent" });


/** Dropdown item. */
const DropdownMenuItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    data-slot="dropdown-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-2 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
export const DropdownMenuItem = /* @__PURE__ */ Object.assign(DropdownMenuItemImpl, { displayName: "DropdownMenuItem" });


/** Dropdown group label. */
const DropdownMenuLabelImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    data-slot="dropdown-label"
    className={cn(
      "px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
export const DropdownMenuLabel = /* @__PURE__ */ Object.assign(DropdownMenuLabelImpl, { displayName: "DropdownMenuLabel" });


/** Dropdown separator. */
const DropdownMenuSeparatorImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    data-slot="dropdown-separator"
    className={cn("-mx-1.5 my-1 h-px bg-border", className)}
    {...props}
  />
));
export const DropdownMenuSeparator = /* @__PURE__ */ Object.assign(DropdownMenuSeparatorImpl, { displayName: "DropdownMenuSeparator" });


/** Shortcut text (right side of the item). */
export function DropdownMenuShortcut({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden
      className={cn("ml-auto text-[11px] tracking-widest text-content-muted", className)}
      {...props}
    />
  );
}
