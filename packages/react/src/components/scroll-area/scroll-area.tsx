"use client";

import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { cn } from "../../lib/cn";

/** Low-level Radix viewport, exported for advanced compositions. */
export const ScrollAreaViewport: typeof ScrollAreaPrimitive.Viewport = /* @__PURE__ */ ScrollAreaPrimitive.Viewport;

/** Low-level Radix scrollbar, exported for advanced compositions. */
export const ScrollAreaScrollbar: typeof ScrollAreaPrimitive.Scrollbar = /* @__PURE__ */ ScrollAreaPrimitive.Scrollbar;

/** Low-level Radix thumb, exported for advanced compositions. */
export const ScrollAreaThumb: typeof ScrollAreaPrimitive.Thumb = /* @__PURE__ */ ScrollAreaPrimitive.Thumb;

/** Low-level Radix corner, exported for advanced compositions. */
export const ScrollAreaCorner: typeof ScrollAreaPrimitive.Corner = /* @__PURE__ */ ScrollAreaPrimitive.Corner;

export interface ScrollAreaProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> {
  /** Which scrollbars are rendered. Default `"vertical"`. */
  orientation?: "vertical" | "horizontal" | "both";
  /** Extra classes for the inner viewport. */
  viewportClassName?: string;
  /** Props forwarded to the inner viewport. */
  viewportProps?: React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Viewport>;
}

function ScrollBar({
  orientation,
  className,
}: {
  orientation: "vertical" | "horizontal";
  className?: string;
}) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none select-none p-0.5 transition-colors",
        orientation === "vertical" ? "h-full w-2.5" : "h-2.5 flex-col",
        className,
      )}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border-strong"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

/**
 * Custom-styled scroll container built on Radix UI ScrollArea. The viewport is
 * keyboard-focusable so arrow keys can scroll content.
 */
const ScrollAreaImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  ScrollAreaProps
>(
  (
    { className, children, orientation = "vertical", viewportClassName, viewportProps, ...props },
    ref,
  ) => (
    <ScrollAreaPrimitive.Root
      ref={ref}
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className={cn(
          "h-full w-full rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
          viewportClassName,
        )}
        {...viewportProps}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {orientation !== "horizontal" ? <ScrollBar orientation="vertical" /> : null}
      {orientation !== "vertical" ? <ScrollBar orientation="horizontal" /> : null}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  ),
);
export const ScrollArea = /* @__PURE__ */ Object.assign(ScrollAreaImpl, { displayName: "ScrollArea" });

