import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/** Localizable labels for `Pagination`. */
export interface PaginationLabels {
  /** Accessible name of the navigation landmark. Default: `"Pagination"`. */
  navigation?: string;
  /** Accessible label of the previous button. Default: `"Previous page"`. */
  previous?: string;
  /** Accessible label of the next button. Default: `"Next page"`. */
  next?: string;
}

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  /** Active page (1-based). */
  page: number;
  /** Total number of pages. */
  totalPages: number;
  /** Callback when the page changes. */
  onPageChange: (page: number) => void;
  /** Number of page buttons around the active page. */
  siblings?: number;
  /** Localizable labels. */
  labels?: PaginationLabels;
}

/** Build a compact page list with ellipses ("…"). */
function buildPages(page: number, totalPages: number, siblings: number): Array<number | "…"> {
  const safeTotal = Math.max(1, Math.floor(totalPages || 1));
  const safePage = Math.min(Math.max(1, page || 1), safeTotal);
  const totalSlots = siblings * 2 + 5;
  if (safeTotal <= totalSlots) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }
  const left = Math.max(safePage - siblings, 1);
  const right = Math.min(safePage + siblings, safeTotal);
  const items: Array<number | "…"> = [1];
  if (left > 2) items.push("…");
  for (let i = Math.max(left, 2); i <= Math.min(right, safeTotal - 1); i += 1) items.push(i);
  if (right < safeTotal - 1) items.push("…");
  items.push(safeTotal);
  return items;
}

/**
 * Pixel-panel style pagination.
 *
 * The active page uses violet + glow; other buttons are transparent with a
 * secondary surface hover. Renders a labelled `<nav>` landmark, marks the
 * current page with `aria-current="page"`, and hides decorative ellipses from
 * assistive technology.
 */
const PaginationImpl = /* @__PURE__ */ React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      className,
      page,
      totalPages,
      onPageChange,
      siblings = 1,
      labels,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    const safeTotal = Math.max(1, Math.floor(totalPages || 1));
    const safePage = Math.min(Math.max(1, page || 1), safeTotal);
    const pages = buildPages(safePage, safeTotal, siblings);

    const itemClass = (active: boolean) =>
      cn(
        "flex h-8 min-w-8 items-center justify-center rounded-sm border px-2 font-display text-sm font-semibold transition-colors",
        active
          ? "border-accent-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
          : "border-transparent text-content-muted hover:border-border-strong hover:bg-surface-alt hover:text-content",
      );

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel ?? labels?.navigation ?? messages.pagination.navigation}
        data-slot="pagination"
        className={cn("k-panel-alt inline-flex items-center gap-1 rounded-md p-1", className)}
        {...props}
      >
        <button
          type="button"
          onClick={() => onPageChange(Math.max(safePage - 1, 1))}
          disabled={safePage <= 1}
          aria-label={labels?.previous ?? messages.pagination.previous}
          className={itemClass(false)}
        >
          ‹
        </button>
        {pages.map((item, index) =>
          item === "…" ? (
            <span
              key={`e-${index}`}
              aria-hidden
              className="px-1 text-sm text-content-muted"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === safePage ? "page" : undefined}
              className={itemClass(item === safePage)}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(safePage + 1, safeTotal))}
          disabled={safePage >= safeTotal}
          aria-label={labels?.next ?? messages.pagination.next}
          className={itemClass(false)}
        >
          ›
        </button>
      </nav>
    );
  },
);
export const Pagination = /* @__PURE__ */ Object.assign(PaginationImpl, { displayName: "Pagination" });

