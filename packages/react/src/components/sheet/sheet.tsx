"use client";

import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

export const Sheet = /* @__PURE__ */ SheetPrimitive.Root;
export const SheetTrigger = /* @__PURE__ */ SheetPrimitive.Trigger;
export const SheetClose = /* @__PURE__ */ SheetPrimitive.Close;
export const SheetPortal = /* @__PURE__ */ SheetPrimitive.Portal;

const sheetVariants = /* @__PURE__ */ cva(
  "k-panel fixed z-[var(--k-z-modal)] flex flex-col gap-4 p-5 pr-12 focus:outline-none motion-reduce:animate-none",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 h-full w-3/4 max-w-sm rounded-l-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
        left:
          "inset-y-0 left-0 h-full w-3/4 max-w-sm rounded-r-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left",
        top:
          "inset-x-0 top-0 h-auto max-h-[85vh] rounded-b-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
        bottom:
          "inset-x-0 bottom-0 h-auto max-h-[85vh] rounded-t-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
      },
    },
    defaultVariants: { side: "right" },
  },
);

/** Overlay sheet. */
const SheetOverlayImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Overlay
    ref={ref}
    data-slot="sheet-overlay"
    className={cn(
      "fixed inset-0 z-[var(--k-z-overlay)] bg-backdrop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
      className,
    )}
    {...props}
  />
));
export const SheetOverlay = /* @__PURE__ */ Object.assign(SheetOverlayImpl, { displayName: "SheetOverlay" });


export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  /** Accessible label for the built-in close button. Default: "Close". */
  closeLabel?: string;
  /** Hide the built-in close button. */
  hideClose?: boolean;
}

/** Sheet (drawer) content anchored to a screen edge. */
const SheetContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Content>,
  SheetContentProps
>(({ className, side = "right", children, closeLabel, hideClose = false, ...props }, ref) => {
  const { messages } = useSekarLocale();
  const resolvedCloseLabel = closeLabel ?? messages.common.close;
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={ref}
        data-slot="sheet-content"
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        {hideClose ? null : (
          <SheetPrimitive.Close
            aria-label={resolvedCloseLabel}
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-sm text-content-muted transition hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  );
});
export const SheetContent = /* @__PURE__ */ Object.assign(SheetContentImpl, { displayName: "SheetContent" });


/** Header sheet. */
export function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

/** Footer sheet. */
export function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2", className)} {...props} />;
}

/** Sheet title. */
const SheetTitleImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Title ref={ref} data-slot="sheet-title" className={cn("font-display text-lg font-bold text-content", className)} {...props} />
));
export const SheetTitle = /* @__PURE__ */ Object.assign(SheetTitleImpl, { displayName: "SheetTitle" });


/** Sheet description. */
const SheetDescriptionImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Description ref={ref} data-slot="sheet-description" className={cn("text-sm text-content-muted", className)} {...props} />
));
export const SheetDescription = /* @__PURE__ */ Object.assign(SheetDescriptionImpl, { displayName: "SheetDescription" });

