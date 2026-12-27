"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../../lib/cn";

/** Tracks whether a Sekar `TooltipProvider` is already mounted above. */
const SekarTooltipProviderContext = /* @__PURE__ */ React.createContext(false);

/**
 * Tooltip provider. Wrap the app once to configure delay/dismiss behavior for
 * all tooltips below it.
 */
export function TooltipProvider({
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <SekarTooltipProviderContext.Provider value={true}>
      <TooltipPrimitive.Provider {...props}>{children}</TooltipPrimitive.Provider>
    </SekarTooltipProviderContext.Provider>
  );
}

/**
 * Tooltip root. Works standalone (falls back to a local provider) or inside a
 * shared `TooltipProvider` for shared delay configuration.
 */
export function Tooltip({
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const hasProvider = React.useContext(SekarTooltipProviderContext);
  const root = (
    <TooltipPrimitive.Root {...props}>{children}</TooltipPrimitive.Root>
  );
  if (hasProvider) return root;
  return <TooltipPrimitive.Provider>{root}</TooltipPrimitive.Provider>;
}

export const TooltipTrigger = /* @__PURE__ */ TooltipPrimitive.Trigger;

/** Tooltip content in the pixel-panel style. */
const TooltipContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      data-slot="tooltip-content"
      className={cn(
        "k-panel z-[var(--k-z-tooltip)] rounded-sm px-2.5 py-1.5 font-display text-xs font-semibold text-content data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
export const TooltipContent = /* @__PURE__ */ Object.assign(TooltipContentImpl, { displayName: "TooltipContent" });

