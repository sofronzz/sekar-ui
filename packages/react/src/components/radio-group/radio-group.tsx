"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "../../lib/cn";

/**
 * Radio group root built on Radix UI. Supports controlled (`value` +
 * `onValueChange`) and uncontrolled (`defaultValue`) usage, roving-tabindex
 * arrow navigation, and native form submission via `name`.
 */
const RadioGroupImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    data-slot="radio-group"
    className={cn("grid gap-2", className)}
    {...props}
  />
));
export const RadioGroup = /* @__PURE__ */ Object.assign(RadioGroupImpl, { displayName: "RadioGroup" });


/**
 * Radio item. Must be rendered inside `RadioGroup`; the checked indicator is
 * drawn automatically.
 */
const RadioGroupItemImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    data-slot="radio-group-item"
    className={cn(
      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-border-strong bg-surface shadow-pop-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-accent-strong",
      className,
    )}
    {...props}
  >
    <RadioGroupPrimitive.Indicator
      data-slot="radio-group-indicator"
      className="inline-flex h-2.5 w-2.5 rounded-full bg-accent"
    />
  </RadioGroupPrimitive.Item>
));
export const RadioGroupItem = /* @__PURE__ */ Object.assign(RadioGroupItemImpl, { displayName: "RadioGroupItem" });

