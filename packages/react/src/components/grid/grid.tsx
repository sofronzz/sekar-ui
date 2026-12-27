"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

/** Number of columns supported by the grid (1–12). */
export type GridCols = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** Grid gap scale. */
export type GridGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";

/*
 * Static class maps (not template strings) so Tailwind can scan them and
 * generate the utilities that are actually used.
 */
const COLS: Record<GridCols, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  7: "grid-cols-7",
  8: "grid-cols-8",
  9: "grid-cols-9",
  10: "grid-cols-10",
  11: "grid-cols-11",
  12: "grid-cols-12",
};

const SM_COLS: Record<GridCols, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
  7: "sm:grid-cols-7",
  8: "sm:grid-cols-8",
  9: "sm:grid-cols-9",
  10: "sm:grid-cols-10",
  11: "sm:grid-cols-11",
  12: "sm:grid-cols-12",
};

const MD_COLS: Record<GridCols, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-6",
  7: "md:grid-cols-7",
  8: "md:grid-cols-8",
  9: "md:grid-cols-9",
  10: "md:grid-cols-10",
  11: "md:grid-cols-11",
  12: "md:grid-cols-12",
};

const LG_COLS: Record<GridCols, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
  7: "lg:grid-cols-7",
  8: "lg:grid-cols-8",
  9: "lg:grid-cols-9",
  10: "lg:grid-cols-10",
  11: "lg:grid-cols-11",
  12: "lg:grid-cols-12",
};

const XL_COLS: Record<GridCols, string> = {
  1: "xl:grid-cols-1",
  2: "xl:grid-cols-2",
  3: "xl:grid-cols-3",
  4: "xl:grid-cols-4",
  5: "xl:grid-cols-5",
  6: "xl:grid-cols-6",
  7: "xl:grid-cols-7",
  8: "xl:grid-cols-8",
  9: "xl:grid-cols-9",
  10: "xl:grid-cols-10",
  11: "xl:grid-cols-11",
  12: "xl:grid-cols-12",
};

const SPAN: Record<GridCols, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-3",
  4: "col-span-4",
  5: "col-span-5",
  6: "col-span-6",
  7: "col-span-7",
  8: "col-span-8",
  9: "col-span-9",
  10: "col-span-10",
  11: "col-span-11",
  12: "col-span-12",
};

const SM_SPAN: Record<GridCols, string> = {
  1: "sm:col-span-1",
  2: "sm:col-span-2",
  3: "sm:col-span-3",
  4: "sm:col-span-4",
  5: "sm:col-span-5",
  6: "sm:col-span-6",
  7: "sm:col-span-7",
  8: "sm:col-span-8",
  9: "sm:col-span-9",
  10: "sm:col-span-10",
  11: "sm:col-span-11",
  12: "sm:col-span-12",
};

const MD_SPAN: Record<GridCols, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
  7: "md:col-span-7",
  8: "md:col-span-8",
  9: "md:col-span-9",
  10: "md:col-span-10",
  11: "md:col-span-11",
  12: "md:col-span-12",
};

const LG_SPAN: Record<GridCols, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  5: "lg:col-span-5",
  6: "lg:col-span-6",
  7: "lg:col-span-7",
  8: "lg:col-span-8",
  9: "lg:col-span-9",
  10: "lg:col-span-10",
  11: "lg:col-span-11",
  12: "lg:col-span-12",
};

const XL_SPAN: Record<GridCols, string> = {
  1: "xl:col-span-1",
  2: "xl:col-span-2",
  3: "xl:col-span-3",
  4: "xl:col-span-4",
  5: "xl:col-span-5",
  6: "xl:col-span-6",
  7: "xl:col-span-7",
  8: "xl:col-span-8",
  9: "xl:col-span-9",
  10: "xl:col-span-10",
  11: "xl:col-span-11",
  12: "xl:col-span-12",
};

const GAP: Record<GridGap, string> = {
  none: "gap-0",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-3",
  lg: "gap-4",
  xl: "gap-6",
};

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Base column count (1–12). Defaults to 1. */
  cols?: GridCols;
  /** Column count at the `sm` breakpoint and up. */
  sm?: GridCols;
  /** Column count at the `md` breakpoint and up. */
  md?: GridCols;
  /** Column count at the `lg` breakpoint and up. */
  lg?: GridCols;
  /** Column count at the `xl` breakpoint and up. */
  xl?: GridCols;
  /** Gap between cells. Defaults to `md` (12px). */
  gap?: GridGap;
}

/**
 * 12-column grid layout.
 *
 * Set the column count with `cols`, then override per breakpoint with `sm`,
 * `md`, `lg`, and `xl`. Control the gap with `gap`. Every class comes from a
 * static map, so it is safe for Tailwind JIT and consistent with the theme.
 */
const GridImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, GridProps>(
  ({ className, cols = 1, sm, md, lg, xl, gap = "md", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="grid"
      className={cn(
        "grid",
        COLS[cols],
        sm && SM_COLS[sm],
        md && MD_COLS[md],
        lg && LG_COLS[lg],
        xl && XL_COLS[xl],
        GAP[gap],
        className,
      )}
      {...props}
    />
  ),
);
export const Grid = /* @__PURE__ */ Object.assign(GridImpl, { displayName: "Grid" });


export interface GridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of columns this item spans (1–12). Defaults to 1. */
  span?: GridCols;
  /** Span at the `sm` breakpoint and up. */
  sm?: GridCols;
  /** Span at the `md` breakpoint and up. */
  md?: GridCols;
  /** Span at the `lg` breakpoint and up. */
  lg?: GridCols;
  /** Span at the `xl` breakpoint and up. */
  xl?: GridCols;
}

/**
 * Cell inside `Grid`.
 *
 * Defaults to a 1-column span; set `span` (and its responsive variants) to
 * stretch across multiple columns.
 */
const GridItemImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, GridItemProps>(
  ({ className, span = 1, sm, md, lg, xl, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="grid-item"
      className={cn(
        SPAN[span],
        sm && SM_SPAN[sm],
        md && MD_SPAN[md],
        lg && LG_SPAN[lg],
        xl && XL_SPAN[xl],
        className,
      )}
      {...props}
    />
  ),
);
export const GridItem = /* @__PURE__ */ Object.assign(GridItemImpl, { displayName: "GridItem" });

