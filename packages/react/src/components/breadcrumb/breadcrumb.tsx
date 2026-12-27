"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/**
 * Breadcrumb navigation landmark (`<nav>` with a localized `aria-label`).
 */
export const Breadcrumb = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"nav">
>(({ className, "aria-label": ariaLabel, ...props }, ref) => {
  const { messages } = useSekarLocale();
  return (
    <nav
      ref={ref}
      aria-label={ariaLabel ?? messages.breadcrumb.label}
      data-slot="breadcrumb"
      className={cn("w-full", className)}
      {...props}
    />
  );
});
Breadcrumb.displayName = "Breadcrumb";

/** Ordered list of breadcrumb items. */
export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.ComponentPropsWithoutRef<"ol">
>(({ className, ...props }, ref) => (
  <ol
    ref={ref}
    data-slot="breadcrumb-list"
    className={cn(
      "flex flex-wrap items-center gap-1.5 break-words font-display text-sm text-content-muted",
      className,
    )}
    {...props}
  />
));
BreadcrumbList.displayName = "BreadcrumbList";

/** A single breadcrumb entry. */
export const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    data-slot="breadcrumb-item"
    className={cn("inline-flex items-center gap-1.5", className)}
    {...props}
  />
));
BreadcrumbItem.displayName = "BreadcrumbItem";

export interface BreadcrumbLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * Render the single child element (e.g. a router link) instead of an `<a>`.
   * The child receives the link's className and data attributes.
   */
  asChild?: boolean;
}

/** Breadcrumb link. Use `asChild` to render a router link. */
export const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ className, asChild = false, children, ...props }, ref) => {
    const classes = cn(
      "rounded-sm font-display text-sm font-semibold text-content-muted underline-offset-2 transition-colors hover:text-content hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
      className,
    );

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{ className?: string }>;
      return React.cloneElement(
        children as React.ReactElement<Record<string, unknown>>,
        {
          ...(props as Record<string, unknown>),
          "data-slot": "breadcrumb-link",
          className: cn(classes, child.props.className),
        },
      );
    }

    return (
      <a ref={ref} data-slot="breadcrumb-link" className={classes} {...props}>
        {children}
      </a>
    );
  },
);
BreadcrumbLink.displayName = "BreadcrumbLink";

/** The current (last) breadcrumb page. */
export const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span">
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    data-slot="breadcrumb-page"
    className={cn("font-display text-sm font-semibold text-content", className)}
    {...props}
  />
));
BreadcrumbPage.displayName = "BreadcrumbPage";

/**
 * Separator between breadcrumb items. Decorative only (`aria-hidden`).
 */
export const BreadcrumbSeparator = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(({ className, children, ...props }, ref) => (
  <li
    ref={ref}
    role="presentation"
    aria-hidden="true"
    data-slot="breadcrumb-separator"
    className={cn("text-content-muted [&>svg]:h-3.5 [&>svg]:w-3.5", className)}
    {...props}
  >
    {children ?? <span aria-hidden>›</span>}
  </li>
));
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

/** Ellipsis marker for collapsed breadcrumb trails. */
export const BreadcrumbEllipsis = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span">
>(({ className, ...props }, ref) => {
  const { messages } = useSekarLocale();
  return (
    <span
      ref={ref}
      role="img"
      aria-label={messages.breadcrumb.more}
      data-slot="breadcrumb-ellipsis"
      className={cn(
        "inline-flex h-6 w-6 items-center justify-center text-content-muted",
        className,
      )}
      {...props}
    >
      <span aria-hidden>…</span>
    </span>
  );
});
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";
