"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "../../lib/cn";

export const Select = /* @__PURE__ */ SelectPrimitive.Root;
export const SelectGroup = /* @__PURE__ */ SelectPrimitive.Group;
export const SelectValue = /* @__PURE__ */ SelectPrimitive.Value;

function Chevron({ down = true }: { down?: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={down ? "m6 9 6 6 6-6" : "m18 15-6-6-6 6"} />
    </svg>
  );
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** Select trigger button. */
const SelectTriggerImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    data-slot="select-trigger"
    className={cn(
      "k-panel-alt flex h-10 w-full items-center justify-between gap-2 rounded-md px-3 py-2 font-display text-sm text-content transition-[box-shadow,border-color] focus-visible:border-accent-strong focus-visible:shadow-pop-lg focus-visible:outline-none data-[placeholder]:text-content-muted disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <span className="text-content-muted">
        <Chevron />
      </span>
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
export const SelectTrigger = /* @__PURE__ */ Object.assign(SelectTriggerImpl, { displayName: "SelectTrigger" });


/** Select menu content in the panel style. */
const SelectContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", sideOffset = 6, ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      position={position}
      sideOffset={sideOffset}
      data-slot="select-content"
      className={cn(
        "k-panel relative z-[var(--k-z-popover)] max-h-72 min-w-[8rem] overflow-hidden rounded-md text-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.Viewport className="p-1.5">{children}</SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
export const SelectContent = /* @__PURE__ */ Object.assign(SelectContentImpl, { displayName: "SelectContent" });


/** Select item with a check indicator. */
const SelectItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    data-slot="select-item"
    className={cn(
      "relative flex w-full cursor-pointer select-none items-center rounded-sm py-2 pl-8 pr-2 font-display text-sm text-content outline-none transition-colors focus:bg-surface-alt data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-4 w-4 items-center justify-center text-accent">
      <SelectPrimitive.ItemIndicator>
        <Check />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
export const SelectItem = /* @__PURE__ */ Object.assign(SelectItemImpl, { displayName: "SelectItem" });


/** Select group label. */
const SelectLabelImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    data-slot="select-label"
    className={cn("px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-content-muted", className)}
    {...props}
  />
));
export const SelectLabel = /* @__PURE__ */ Object.assign(SelectLabelImpl, { displayName: "SelectLabel" });


/** Select separator. */
const SelectSeparatorImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    data-slot="select-separator"
    className={cn("-mx-1 my-1 h-px bg-border", className)}
    {...props}
  />
));
export const SelectSeparator = /* @__PURE__ */ Object.assign(SelectSeparatorImpl, { displayName: "SelectSeparator" });


export { Chevron as SelectChevron };
