"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import type { SemanticTone } from "../../lib/tone";
import { useSekarLocale } from "../../localization";

/** Status tone for the `Alert` component. */
export type AlertVariant = SemanticTone;

const alertVariants = /* @__PURE__ */ cva("k-panel-alt flex items-start gap-3 rounded-md border-l-4 p-4", {
  variants: {
    variant: {
      info: "border-l-info",
      success: "border-l-success",
      warning: "border-l-warning",
      danger: "border-l-danger",
    },
  },
  defaultVariants: { variant: "info" },
});

const ICON_STYLE: Record<AlertVariant, { glyph: string; bg: string; text: string }> = {
  info: { glyph: "i", bg: "bg-info-soft", text: "text-info-text" },
  success: { glyph: "✓", bg: "bg-success-soft", text: "text-success-text" },
  warning: { glyph: "!", bg: "bg-warning-soft", text: "text-warning-text" },
  danger: { glyph: "✕", bg: "bg-danger-soft", text: "text-danger-text" },
};

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof alertVariants> {
  /** Short alert title (optional; you can also use `AlertTitle`). */
  title?: React.ReactNode;
  /** Short alert description (optional; you can also use `AlertDescription`). */
  description?: React.ReactNode;
  /** Action slot on the right side of the alert (e.g. a button). */
  action?: React.ReactNode;
  /** When set, shows a close button on the right side. */
  onClose?: () => void;
  /** `aria-label` of the close button. Default: `"Close"`. */
  closeLabel?: string;
  /** Show a status icon on the left. Default: `true`. */
  icon?: boolean;
}

/**
 * Sekar Alert — one component for all status message needs.
 *
 * Supports two usage styles:
 * 1. Compact props: `title`, `description`, `action`, `onClose`.
 * 2. Composition: children `AlertTitle`, `AlertDescription`, `AlertAction`.
 *
 * `variant`: `info` | `success` | `warning` | `danger`.
 */
const AlertImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = "info",
      title,
      description,
      action,
      onClose,
      closeLabel,
      icon = true,
      role,
      children,
      ...props
    },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    const resolvedCloseLabel = closeLabel ?? messages.common.close;
    const style = ICON_STYLE[variant ?? "info"];
    const resolvedRole = role ?? (variant === "danger" ? "alert" : "status");
    return (
      <div
        ref={ref}
        role={resolvedRole}
        aria-live={resolvedRole === "alert" ? "assertive" : undefined}
        data-slot="alert"
        data-variant={variant}
        className={cn(alertVariants({ variant }), className)}
        {...props}
      >
        {icon ? (
          <span
            aria-hidden
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-xs font-bold",
              style.bg,
              style.text,
            )}
          >
            {style.glyph}
          </span>
        ) : null}

        <div data-slot="alert-content" className="flex min-w-0 flex-1 flex-col gap-1">
          {title ? <AlertTitle className={style.text}>{title}</AlertTitle> : null}
          {description ? <AlertDescription>{description}</AlertDescription> : null}
          {children ? (
            typeof children === "string" || typeof children === "number" ? (
              <div className="text-sm text-content-muted">{children}</div>
            ) : (
              children
            )
          ) : null}
        </div>

        {action ? <div className="shrink-0 self-start">{action}</div> : null}
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={resolvedCloseLabel}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-content-muted transition hover:text-content focus-visible:outline-none focus-visible:shadow-pop-sm"
          >
            ✕
          </button>
        ) : null}
      </div>
    );
  },
);
export const Alert = /* @__PURE__ */ Object.assign(AlertImpl, { displayName: "Alert" });


/** Alert title; Sekar display typography. */
const AlertTitleImpl = /* @__PURE__ */ React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="alert-title"
    className={cn("font-display text-sm font-bold text-content", className)}
    {...props}
  />
));
export const AlertTitle = /* @__PURE__ */ Object.assign(AlertTitleImpl, { displayName: "AlertTitle" });


/** Alert body/description with muted text. */
const AlertDescriptionImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn("text-sm text-content-muted", className)}
      {...props}
    />
  ),
);
export const AlertDescription = /* @__PURE__ */ Object.assign(AlertDescriptionImpl, { displayName: "AlertDescription" });


/** Action slot inside the alert content (use the `action` prop for right-side actions). */
const AlertActionImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-action"
      className={cn("mt-1 flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  ),
);
export const AlertAction = /* @__PURE__ */ Object.assign(AlertActionImpl, { displayName: "AlertAction" });

