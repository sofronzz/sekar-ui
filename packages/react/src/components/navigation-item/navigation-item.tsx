import * as React from "react";
import { cn } from "../../lib/cn";

export interface NavigationItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon on the left. */
  icon?: React.ReactNode;
  /** Menu label. */
  label: string;
  /** Active state (the page is currently open). */
  active?: boolean;
  /**
   * Render the single child element (e.g. a router link) instead of a button.
   * The child receives the item's className, data attributes, and aria-current.
   */
  asChild?: boolean;
}

const ITEM_CLASS =
  "flex h-10 w-full shrink-0 items-center gap-3 rounded-md border-2 px-3 font-display text-sm font-semibold transition-[transform,box-shadow,background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50";

/**
 * Sidebar navigation item (v2).
 *
 * Active: accent border and background + glow. Inactive: transparent with a
 * panel hover. `aria-current` is set automatically so screen readers announce
 * the active page. Use `asChild` to render a router link instead of a button.
 */
const NavigationItemImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, NavigationItemProps>(
  ({ className, icon, label, active = false, asChild = false, children, ...props }, ref) => {
    const state = active ? "active" : "default";
    const classes = cn(
      ITEM_CLASS,
      active
        ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
        : "border-transparent text-content-muted hover:border-border-strong hover:bg-accent hover:text-[color:var(--k-color-accent-text)] hover:shadow-pop-sm",
      className,
    );
    const content = (
      <>
        {icon ? <span className="shrink-0">{icon}</span> : null}
        <span className="truncate">{label}</span>
      </>
    );

    if (asChild && React.isValidElement(children)) {
      const childProps = children.props as {
        className?: string;
        children?: React.ReactNode;
      };
      const hasChildContent =
        childProps.children !== undefined &&
        childProps.children !== null &&
        childProps.children !== false &&
        childProps.children !== "";
      return React.cloneElement(
        children as React.ReactElement<Record<string, unknown>>,
        {
          ...(props as Record<string, unknown>),
          "data-slot": "navigation-item",
          "data-state": state,
          "aria-current": active ? "page" : undefined,
          className: cn(classes, childProps.className),
        },
        icon ? <span className="shrink-0">{icon}</span> : null,
        hasChildContent ? childProps.children : content,
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        data-slot="navigation-item"
        data-state={state}
        aria-current={active ? "page" : undefined}
        className={classes}
        {...props}
      >
        {content}
        {children}
      </button>
    );
  },
);
export const NavigationItem = /* @__PURE__ */ Object.assign(NavigationItemImpl, { displayName: "NavigationItem" });

