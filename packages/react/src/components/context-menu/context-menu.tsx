"use client";

import * as React from "react";
import * as ContextMenuPrimitive from "@radix-ui/react-context-menu";
import { cn } from "../../lib/cn";

/** Context menu root. */
export const ContextMenu: typeof ContextMenuPrimitive.Root = /* @__PURE__ */ ContextMenuPrimitive.Root;

/** Area that opens the context menu (right-click / context menu key / long press). */
export const ContextMenuTrigger: typeof ContextMenuPrimitive.Trigger = /* @__PURE__ */ ContextMenuPrimitive.Trigger;

/** Group of related items. */
export const ContextMenuGroup: typeof ContextMenuPrimitive.Group = /* @__PURE__ */ ContextMenuPrimitive.Group;

/** Portal for rendering menu content at the document root. */
export const ContextMenuPortal: typeof ContextMenuPrimitive.Portal = /* @__PURE__ */ ContextMenuPrimitive.Portal;

/** Submenu root. */
export const ContextMenuSub: typeof ContextMenuPrimitive.Sub = /* @__PURE__ */ ContextMenuPrimitive.Sub;

/** Radio group inside the menu. */
export const ContextMenuRadioGroup: typeof ContextMenuPrimitive.RadioGroup = /* @__PURE__ */ ContextMenuPrimitive.RadioGroup;

/** Item that opens a nested submenu. */
const ContextMenuSubTriggerImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubTrigger> & {
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <ContextMenuPrimitive.SubTrigger
    ref={ref}
    data-slot="context-menu-sub-trigger"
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
  </ContextMenuPrimitive.SubTrigger>
));
export const ContextMenuSubTrigger = /* @__PURE__ */ Object.assign(ContextMenuSubTriggerImpl, { displayName: "ContextMenuSubTrigger" });


/** Submenu content panel. */
const ContextMenuSubContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Portal>
    <ContextMenuPrimitive.SubContent
      ref={ref}
      data-slot="context-menu-sub-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] min-w-40 overflow-hidden rounded-md p-1.5 text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </ContextMenuPrimitive.Portal>
));
export const ContextMenuSubContent = /* @__PURE__ */ Object.assign(ContextMenuSubContentImpl, { displayName: "ContextMenuSubContent" });


/** Radio item (use inside `ContextMenuRadioGroup`). */
const ContextMenuRadioItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <ContextMenuPrimitive.RadioItem
    ref={ref}
    data-slot="context-menu-radio-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-8 pr-2.5 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 inline-flex h-4 w-4 items-center justify-center">
      <ContextMenuPrimitive.ItemIndicator>
        <span aria-hidden className="block h-2 w-2 rounded-full bg-accent" />
      </ContextMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </ContextMenuPrimitive.RadioItem>
));
export const ContextMenuRadioItem = /* @__PURE__ */ Object.assign(ContextMenuRadioItemImpl, { displayName: "ContextMenuRadioItem" });


/** Checkbox item. */
const ContextMenuCheckboxItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem>
>(({ className, children, ...props }, ref) => (
  <ContextMenuPrimitive.CheckboxItem
    ref={ref}
    data-slot="context-menu-checkbox-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-8 pr-2.5 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 inline-flex h-4 w-4 items-center justify-center">
      <ContextMenuPrimitive.ItemIndicator>
        <span aria-hidden className="text-xs">✓</span>
      </ContextMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </ContextMenuPrimitive.CheckboxItem>
));
export const ContextMenuCheckboxItem = /* @__PURE__ */ Object.assign(ContextMenuCheckboxItemImpl, { displayName: "ContextMenuCheckboxItem" });


/** Indicator renderer for custom control compositions. */
export const ContextMenuItemIndicator: typeof ContextMenuPrimitive.ItemIndicator = /* @__PURE__ */ ContextMenuPrimitive.ItemIndicator;

/** Context menu content panel. */
const ContextMenuContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Portal>
    <ContextMenuPrimitive.Content
      ref={ref}
      data-slot="context-menu-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] min-w-44 overflow-hidden rounded-md p-1.5 text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </ContextMenuPrimitive.Portal>
));
export const ContextMenuContent = /* @__PURE__ */ Object.assign(ContextMenuContentImpl, { displayName: "ContextMenuContent" });


/** Context menu item. */
const ContextMenuItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <ContextMenuPrimitive.Item
    ref={ref}
    data-slot="context-menu-item"
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-2 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
export const ContextMenuItem = /* @__PURE__ */ Object.assign(ContextMenuItemImpl, { displayName: "ContextMenuItem" });


/** Group label. */
const ContextMenuLabelImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <ContextMenuPrimitive.Label
    ref={ref}
    data-slot="context-menu-label"
    className={cn(
      "px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
export const ContextMenuLabel = /* @__PURE__ */ Object.assign(ContextMenuLabelImpl, { displayName: "ContextMenuLabel" });


/** Separator between menu sections. */
const ContextMenuSeparatorImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Separator
    ref={ref}
    data-slot="context-menu-separator"
    className={cn("-mx-1.5 my-1 h-px bg-border", className)}
    {...props}
  />
));
export const ContextMenuSeparator = /* @__PURE__ */ Object.assign(ContextMenuSeparatorImpl, { displayName: "ContextMenuSeparator" });


/** Shortcut hint text aligned to the right of an item. */
export function ContextMenuShortcut({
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
