"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

export const Dialog = /* @__PURE__ */ DialogPrimitive.Root;
export const DialogTrigger = /* @__PURE__ */ DialogPrimitive.Trigger;
export const DialogClose = /* @__PURE__ */ DialogPrimitive.Close;
export const DialogPortal = /* @__PURE__ */ DialogPrimitive.Portal;

/** Dark overlay + blur behind the dialog. */
const DialogOverlayImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    data-slot="dialog-overlay"
    className={cn(
      "fixed inset-0 z-[var(--k-z-overlay)] bg-backdrop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none",
      className,
    )}
    {...props}
  />
));
export const DialogOverlay = /* @__PURE__ */ Object.assign(DialogOverlayImpl, { displayName: "DialogOverlay" });


export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /** Accessible label for the built-in close button. Default: "Close". */
  closeLabel?: string;
  /** Hide the built-in close button. */
  hideClose?: boolean;
}

/** Dialog content with a panel surface. */
const DialogContentImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, closeLabel, hideClose = false, ...props }, ref) => {
  const { messages } = useSekarLocale();
  const resolvedCloseLabel = closeLabel ?? messages.common.close;
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        data-slot="dialog-content"
        className={cn(
          "k-panel fixed left-1/2 top-1/2 z-[var(--k-z-modal)] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg p-5 focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none",
          className,
        )}
        {...props}
      >
        {children}
        {hideClose ? null : (
          <DialogPrimitive.Close
            aria-label={resolvedCloseLabel}
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-sm text-content-muted transition hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
});
export const DialogContent = /* @__PURE__ */ Object.assign(DialogContentImpl, { displayName: "DialogContent" });


/** Header dialog. */
export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5 text-left", className)} {...props} />;
}

/** Dialog footer (actions). */
export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

/** Dialog title (required for accessibility). */
const DialogTitleImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    data-slot="dialog-title"
    className={cn("font-display text-lg font-bold text-content", className)}
    {...props}
  />
));
export const DialogTitle = /* @__PURE__ */ Object.assign(DialogTitleImpl, { displayName: "DialogTitle" });


/** Dialog description. */
const DialogDescriptionImpl = /* @__PURE__ */ React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    data-slot="dialog-description"
    className={cn("text-sm text-content-muted", className)}
    {...props}
  />
));
export const DialogDescription = /* @__PURE__ */ Object.assign(DialogDescriptionImpl, { displayName: "DialogDescription" });

