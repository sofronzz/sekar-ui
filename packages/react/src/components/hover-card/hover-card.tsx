"use client";

import * as React from "react";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import { cn } from "../../lib/cn";

/** Hover card root. */
export const HoverCard: typeof HoverCardPrimitive.Root = /* @__PURE__ */ HoverCardPrimitive.Root;

/**
 * Trigger element. Radix opens the card on hover and on keyboard focus, and
 * closes it on blur/Escape.
 */
export const HoverCardTrigger: typeof HoverCardPrimitive.Trigger = /* @__PURE__ */ HoverCardPrimitive.Trigger;

/**
 * Hover card panel rendered in a portal. Defaults to a 300ms open delay to
 * avoid accidental popups while moving the pointer.
 */
const HoverCardContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof HoverCardPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof HoverCardPrimitive.Content>
>(({ className, align = "center", sideOffset = 8, ...props }, ref) => (
  <HoverCardPrimitive.Portal>
    <HoverCardPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      data-slot="hover-card-content"
      className={cn(
        "k-panel z-[var(--k-z-popover)] w-72 rounded-md p-4 text-content shadow-pop-md focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </HoverCardPrimitive.Portal>
));
export const HoverCardContent = /* @__PURE__ */ Object.assign(HoverCardContentImpl, { displayName: "HoverCardContent" });

