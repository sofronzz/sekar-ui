"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../../lib/cn";

/** Popover root. */
export const Popover: typeof PopoverPrimitive.Root = /* @__PURE__ */ PopoverPrimitive.Root;

/** Element that toggles the popover. */
export const PopoverTrigger: typeof PopoverPrimitive.Trigger = /* @__PURE__ */ PopoverPrimitive.Trigger;

/** Optional anchor for positioning the popover relative to another element. */
export const PopoverAnchor: typeof PopoverPrimitive.Anchor = /* @__PURE__ */ PopoverPrimitive.Anchor;

/** Closes the enclosing popover. */
export const PopoverClose: typeof PopoverPrimitive.Close = /* @__PURE__ */ PopoverPrimitive.Close;

/**
 * Popover panel rendered in a portal, styled with the Sekar pixel-panel
 * surface and popover z-index token.
 */
const PopoverContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 8, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      data-slot="popover-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] w-72 rounded-md p-4 text-content shadow-pop-md focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
export const PopoverContent = /* @__PURE__ */ Object.assign(PopoverContentImpl, { displayName: "PopoverContent" });

