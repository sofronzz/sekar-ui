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
}

/**
 * Sidebar navigation item (v2).
 *
 * Active: accent border and background + glow. Inactive: transparent with a
 * panel hover. `aria-current` is set automatically so screen readers announce
 * the active page.
 */
export const NavigationItem = React.forwardRef<HTMLButtonElement, NavigationItemProps>(
  ({ className, icon, label, active = false, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      data-slot="navigation-item"
      data-state={active ? "active" : "default"}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 w-full shrink-0 items-center gap-3 rounded-md border-2 px-3 font-display text-sm font-semibold transition-[transform,box-shadow,background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
        active
          ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
          : "border-transparent text-content-muted hover:border-border-strong hover:bg-accent hover:text-[color:var(--k-color-accent-text)] hover:shadow-pop-sm",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className={cn("shrink-0", active ? "text-current" : "text-current")}>
          {icon}
        </span>
      ) : null}
      <span className="truncate">{label}</span>
    </button>
  ),
);
NavigationItem.displayName = "NavigationItem";
