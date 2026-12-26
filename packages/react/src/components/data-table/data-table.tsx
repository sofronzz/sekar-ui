"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";
import { Button } from "../button/button";
import { SearchField } from "../search-field/search-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select/select";
import { Pagination } from "../pagination/pagination";
import { Skeleton } from "../skeleton/skeleton";
import { Checkbox } from "../checkbox/checkbox";

export interface DataTableColumn<T> {
  /** Unique column key (used for sorting and React keys). */
  key: string;
  /** Column header text. */
  header: string;
  /** Extract a value for sorting and default cell text. */
  accessor?: (row: T) => string | number;
  /** Custom cell renderer. */
  render?: (row: T) => React.ReactNode;
  /** Whether the column can be sorted. Defaults to true. */
  sortable?: boolean;
  align?: "left" | "center" | "right";
  /** Hide the column from the global search. */
  searchable?: boolean;
  /** Column width (e.g. "160px" or "20%"). */
  width?: string | number;
}

/** Active sort column and direction. */
export interface DataTableSort {
  /** Key of the sorted column. */
  key: string;
  /** Sort direction. */
  dir: "asc" | "desc";
}

/**
 * Controlled filter values: maps a `key` (from `DataTableFilter.key`) to an
 * option value. A missing/`undefined` key means "all" (no filter).
 */
export type DataTableFilterValues = Record<string, string | undefined>;

/** Filter definition based on the unique values of a single column. */
export interface DataTableFilter<T = Record<string, unknown>> {
  /** Key of the filtered column. */
  key: string;
  /** Filter label (column name). */
  label: string;
  /**
   * Option list. When omitted, options are derived automatically from the
   * column's unique values in the supplied data.
   */
  options?: string[];
  /**
   * Custom predicate that replaces equality matching.
   * Useful for range, prefix, or specially parsed filters.
   */
  match?: (row: T, value: string) => boolean;
}

/** Localizable internal DataTable text. */
export interface DataTableLabels {
  /** Label for the "all" option in filter dropdowns. */
  all?: (label: string) => string;
  /** aria-label for the filter trigger. */
  filterAria?: (label: string) => string;
  /** Text of the reset-filters button. */
  resetFilters?: string;
  /** aria-label for the search field. */
  searchAria?: string;
  /** aria-label for the header checkbox. */
  selectAll?: string;
  /** aria-label for a row checkbox. */
  selectRow?: string;
  /** Format for the row-range summary in the footer. */
  showing?: (from: number, to: number, total: number) => string;
  /** Text shown when there is no data in the footer. */
  zeroData?: string;
  /** Label before the page-size dropdown. */
  rows?: string;
  /** aria-label for the page-size dropdown. */
  pageSizeAria?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  className?: string;
  emptyMessage?: string;
  /** Custom node for the empty state (replaces `emptyMessage`). */
  emptyState?: React.ReactNode;
  /** Show a global search field in the toolbar. */
  searchable?: boolean;
  /** Search placeholder. */
  searchPlaceholder?: string;
  /** Per-column (dropdown) filters in the toolbar. */
  filters?: DataTableFilter<T>[];
  /**
   * Controlled search value. When provided (including an empty string), the
   * component does not mutate its internal search state.
   */
  search?: string;
  /** Called when the search value changes (controlled and uncontrolled modes). */
  onSearchChange?: (value: string) => void;
  /**
   * Controlled per-column filter values. When provided, the component does not
   * mutate its internal filter state. In controlled pagination mode the parent
   * should reset `page` whenever the filter values change.
   */
  filterValues?: DataTableFilterValues;
  /** Called when the filter values change (controlled and uncontrolled modes). */
  onFilterChange?: (values: DataTableFilterValues) => void;
  /** Skip local filtering and search; rows are assumed to be filtered by the server. */
  manualFiltering?: boolean;
  /** Extra action slot on the right side of the toolbar (e.g. an add button). */
  toolbarActions?: React.ReactNode;
  /** Render row-selection checkboxes. */
  selectable?: boolean;
  /** Callback when the selected rows change. */
  onSelectionChange?: (rows: T[]) => void;
  /** Page size. In controlled page-size mode (`onPageSizeChange` provided), this
   * value is the active page size. */
  pageSize?: number;
  /** Initial page size when page-size selection is uncontrolled. */
  defaultPageSize?: number;
  /** Page-size options selectable in the footer. */
  pageSizeOptions?: number[];
  /**
   * Controlled sort state. When provided (including `null` for unsorted), the
   * component never mutates its internal sort state.
   */
  sort?: DataTableSort | null;
  /**
   * Called with the next sort state when the user activates a sortable header
   * (both controlled and uncontrolled modes).
   */
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Initial column sort when sorting is uncontrolled. */
  defaultSort?: DataTableSort;
  /** Active page (1-based) when pagination is controlled. */
  page?: number;
  /** Called when the user changes page. */
  onPageChange?: (page: number) => void;
  /**
   * Called when the user picks a rows-per-page value. When provided, `pageSize`
   * is treated as controlled and the component does not mutate its internal
   * page size.
   */
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * Total rows across all pages. Used to compute the page count in
   * `manualPagination` mode (defaults to the number of supplied rows).
   */
  totalRows?: number;
  /** Skip local sorting; rows are assumed to be sorted by the server. */
  manualSorting?: boolean;
  /**
   * Skip local page slicing; rows are assumed to already be the active page
   * from the server. The page count is derived from `totalRows`.
   */
  manualPagination?: boolean;
  /** Callback when a row is clicked. */
  onRowClick?: (row: T) => void;
  /** Extra class name per row. */
  rowClassName?: (row: T) => string | undefined;
  /** Show a skeleton while data is loading. */
  loading?: boolean;
  /** Number of skeleton rows while loading (default: pageSize or 3). */
  loadingRows?: number;
  /** Limit the table height (vertical scroll inside the panel). */
  maxHeight?: string | number;
  /**
   * Keep the header visible while the table scrolls. Requires `maxHeight` to
   * create the internal scroll container; without it the header does not stick.
   */
  stickyHeader?: boolean;
  /** Accessible caption (rendered visually hidden). */
  caption?: React.ReactNode;
  /** Accessible name for the table when no `caption` is provided. */
  "aria-label"?: string;
  /** Localizable internal text (defaults are in English). */
  labels?: DataTableLabels;
  /** Unique row key for selection (defaults to the row index). */
  rowKey?: (row: T, index: number) => string;
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

const ALL = "__sekar_filter_all__";

function SortArrow({ dir }: { dir: "asc" | "desc" | null }) {
  return (
    <span
      className={dir ? "text-accent-strong" : "text-content-muted"}
      aria-hidden
    >
      {dir === "asc" ? "▲" : dir === "desc" ? "▼" : "↕"}
    </span>
  );
}

/**
 * Safely read a row property by key name.
 *
 * `T` is intentionally not constrained to `Record<string, unknown>` so that
 * `interface` types without an index signature remain usable; the value is
 * read as `unknown` and validated by the caller.
 */
function readRowProperty<T extends object>(row: T, key: string): unknown {
  if (!(key in row)) return undefined;
  return (row as Record<string, unknown>)[key];
}

/** Read the raw cell value for sorting, filtering, and search. */
function cellValue<T extends object>(
  row: T,
  column?: DataTableColumn<T>,
  key?: string,
): string | number {
  if (column?.accessor) return column.accessor(row);
  const value = readRowProperty(row, key ?? column?.key ?? "");
  if (typeof value === "number" || typeof value === "string") return value;
  return String(value ?? "");
}

/** Compare two cell values; numbers compare numerically, everything else by localeCompare. */
function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en", { numeric: true });
}

/** Interactive controls that must not trigger the row-click action. */
const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, [role="button"], [role="checkbox"], [role="switch"], [contenteditable="true"]';

/** Check whether the event target is inside an interactive control. */
function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null;
}

/**
 * Sekar data table with common business-table features.
 *
 * Supports client-side sorting, global search, per-column filters (manual
 * options or derived from the data, plus a custom predicate), row selection,
 * client-side pagination with selectable page sizes, sticky header, row
 * clicks, a custom empty state, and a loading state (skeleton).
 *
 * Sorting, pagination, search, and filters can be controlled from the parent
 * (`sort`/`onSortChange`, `page`/`onPageChange`, `pageSize`/`onPageSizeChange`,
 * `search`/`onSearchChange`, `filterValues`/`onFilterChange`), and server-side
 * mode (`manualSorting`, `manualPagination`, `manualFiltering`, `totalRows`) is
 * supported without re-sorting, re-slicing, or re-filtering the supplied rows.
 */
export function DataTable<T extends object>({
  columns,
  data,
  className,
  emptyMessage,
  emptyState,
  searchable = false,
  searchPlaceholder,
  filters,
  search: controlledSearch,
  onSearchChange,
  filterValues: controlledFilterValues,
  onFilterChange,
  manualFiltering = false,
  toolbarActions,
  selectable = false,
  onSelectionChange,
  pageSize,
  defaultPageSize,
  pageSizeOptions,
  sort: controlledSort,
  onSortChange,
  defaultSort,
  page: controlledPage,
  onPageChange,
  onPageSizeChange,
  totalRows,
  manualSorting = false,
  manualPagination = false,
  onRowClick,
  rowClassName,
  loading = false,
  loadingRows,
  maxHeight,
  stickyHeader = false,
  caption,
  "aria-label": tableLabel,
  labels,
  rowKey,
}: DataTableProps<T>) {
  const { messages: localeMessages } = useSekarLocale();
  const dt = localeMessages.dataTable;
  const labelAll = labels?.all ?? dt.all;
  const labelFilterAria = labels?.filterAria ?? dt.filterAria;
  const labelShowing = labels?.showing ?? dt.showing;
  const [uncontrolledSort, setUncontrolledSort] = React.useState<DataTableSort | null>(
    defaultSort ?? null,
  );
  const activeSort = controlledSort !== undefined ? controlledSort : uncontrolledSort;
  const [uncontrolledQuery, setUncontrolledQuery] = React.useState("");
  const activeQuery = controlledSearch !== undefined ? controlledSearch : uncontrolledQuery;
  const [uncontrolledFilterValues, setUncontrolledFilterValues] =
    React.useState<DataTableFilterValues>({});
  const activeFilterValues =
    controlledFilterValues !== undefined
      ? controlledFilterValues
      : uncontrolledFilterValues;
  const [uncontrolledPage, setUncontrolledPage] = React.useState(1);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  const pageSizeOptionsKey = pageSizeOptions?.join(",");
  const pageSizeControlled = onPageSizeChange !== undefined;
  const [chosenPageSize, setChosenPageSize] = React.useState<number>(
    defaultPageSize ?? pageSize ?? pageSizeOptions?.[0] ?? 0,
  );
  React.useEffect(() => {
    if (pageSizeControlled) return;
    setChosenPageSize(pageSize ?? defaultPageSize ?? pageSizeOptions?.[0] ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageSize, pageSizeOptionsKey, pageSizeControlled]);

  const activePageSize = pageSizeOptions?.length
    ? pageSizeControlled
      ? (pageSize ?? pageSizeOptions[0] ?? 0)
      : chosenPageSize
    : (pageSize ?? 0);

  /** Rows paired with their unique keys. */
  const entries = React.useMemo(
    () => data.map((row, index) => ({ row, key: rowKey ? rowKey(row, index) : String(index) })),
    [data, rowKey],
  );

  // Warn in development when selection relies on the index-based default key.
  React.useEffect(() => {
    const env = (
      globalThis as { process?: { env?: { NODE_ENV?: string } } }
    ).process?.env?.NODE_ENV;
    if (selectable && !rowKey && env === "development") {
      console.warn(
        "DataTable: `rowKey` should be provided when `selectable` is enabled, otherwise selection may target the wrong row when data is reordered or paginated.",
      );
    }
  }, [selectable, rowKey]);

  /** Column lookup used by sorting and filtering (avoids repeated `find` in loops). */
  const columnsByKey = React.useMemo(
    () => new Map(columns.map((column) => [column.key, column])),
    [columns],
  );

  /** Fill in filter options that were not provided manually from the data's unique values. */
  const resolvedFilters = React.useMemo(() => {
    if (!filters) return undefined;
    return filters.map((filter) => {
      if (filter.options) return { ...filter, options: filter.options };
      const column = columnsByKey.get(filter.key);
      const unique = Array.from(
        new Set(
          entries
            .map((entry) => String(cellValue(entry.row, column, filter.key)))
            .filter((value) => value !== ""),
        ),
      ).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
      return { ...filter, options: unique };
    });
  }, [filters, entries, columnsByKey]);

  /** Apply search and column filters (skipped in server-side `manualFiltering` mode). */
  const filtered = React.useMemo(() => {
    if (manualFiltering) return entries;
    const q = activeQuery.trim().toLowerCase();
    return entries.filter(({ row }) => {
      if (q) {
        const match = columns.some((column) => {
          if (column.searchable === false) return false;
          return String(cellValue(row, column)).toLowerCase().includes(q);
        });
        if (!match) return false;
      }
      if (resolvedFilters) {
        for (const filter of resolvedFilters) {
          const selectedValue = activeFilterValues[filter.key];
          if (!selectedValue || selectedValue === ALL) continue;
          if (filter.match) {
            if (!filter.match(row, selectedValue)) return false;
          } else {
            const column = columnsByKey.get(filter.key);
            if (String(cellValue(row, column, filter.key)) !== selectedValue) return false;
          }
        }
      }
      return true;
    });
  }, [
    entries,
    manualFiltering,
    activeQuery,
    resolvedFilters,
    activeFilterValues,
    columns,
    columnsByKey,
  ]);

  /** Apply sorting (skipped in server-side `manualSorting` mode). */
  const sorted = React.useMemo(() => {
    if (!activeSort || manualSorting) return filtered;
    const column = columnsByKey.get(activeSort.key);
    return [...filtered].sort((a, b) => {
      const result = compareValues(
        cellValue(a.row, column, activeSort.key),
        cellValue(b.row, column, activeSort.key),
      );
      return activeSort.dir === "asc" ? result : -result;
    });
  }, [filtered, activeSort, columnsByKey, manualSorting]);

  const totalRowCount = manualPagination
    ? (totalRows ?? sorted.length)
    : sorted.length;
  const totalPages = activePageSize
    ? Math.max(1, Math.ceil(totalRowCount / activePageSize))
    : 1;
  const activePage = controlledPage !== undefined ? controlledPage : uncontrolledPage;
  const currentPage = Math.min(Math.max(activePage, 1), totalPages);

  /** Slice rows to the active page (skipped in server-side `manualPagination` mode). */
  const paged = React.useMemo(() => {
    if (manualPagination || !activePageSize) return sorted;
    const start = (currentPage - 1) * activePageSize;
    return sorted.slice(start, start + activePageSize);
  }, [sorted, manualPagination, activePageSize, currentPage]);

  // Reset to page 1 when filters, search, sort, or page size change.
  React.useEffect(() => {
    if (controlledPage === undefined) setUncontrolledPage(1);
  }, [activeQuery, activeFilterValues, activeSort, activePageSize, controlledPage]);

  // Prune selected keys that no longer exist in the supplied data.
  React.useEffect(() => {
    const validKeys = new Set(entries.map((entry) => entry.key));
    setSelected((current) => {
      let changed = false;
      const next = new Set<string>();
      for (const key of current) {
        if (validKeys.has(key)) next.add(key);
        else changed = true;
      }
      return changed ? next : current;
    });
  }, [entries]);

  // Notify the parent when the selection changes (not on initial mount).
  const onSelectionRef = React.useRef(onSelectionChange);
  React.useEffect(() => {
    onSelectionRef.current = onSelectionChange;
  });
  // Keep the last signature so the parent is not called repeatedly when
  // `entries` changes identity (e.g. `rowKey` is an inline function prop).
  const lastSelectionSignatureRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!onSelectionRef.current) return;
    const selectedEntries = entries.filter((entry) => selected.has(entry.key));
    const signature = selectedEntries
      .map((entry) => entry.key)
      .sort()
      .join("\u0000");
    if (lastSelectionSignatureRef.current === signature) return;
    if (lastSelectionSignatureRef.current === null && signature === "") {
      lastSelectionSignatureRef.current = "";
      return;
    }
    lastSelectionSignatureRef.current = signature;
    onSelectionRef.current(selectedEntries.map((entry) => entry.row));
  }, [selected, entries]);

  const pageKeys = paged.map((entry) => entry.key);
  const selectedOnPage = pageKeys.filter((key) => selected.has(key));
  const allOnPageSelected = pageKeys.length > 0 && selectedOnPage.length === pageKeys.length;
  const someOnPageSelected = selectedOnPage.length > 0 && !allOnPageSelected;

  const toggleAllOnPage = () => {
    setSelected((current) => {
      const next = new Set(current);
      if (allOnPageSelected) {
        pageKeys.forEach((key) => next.delete(key));
      } else {
        pageKeys.forEach((key) => next.add(key));
      }
      return next;
    });
  };

  const toggleRow = (key: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleSort = (key: string) => {
    const prev = activeSort;
    const next: DataTableSort | null =
      !prev || prev.key !== key
        ? { key, dir: "asc" }
        : prev.dir === "asc"
          ? { key, dir: "desc" }
          : null;
    if (controlledSort === undefined) setUncontrolledSort(next);
    onSortChange?.(next);
  };

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.min(Math.max(nextPage, 1), totalPages);
    if (controlledPage === undefined) setUncontrolledPage(bounded);
    onPageChange?.(bounded);
  };

  const handlePageSizeChange = (nextPageSize: number) => {
    if (!pageSizeControlled) setChosenPageSize(nextPageSize);
    onPageSizeChange?.(nextPageSize);
    if (controlledPage === undefined) {
      setUncontrolledPage(1);
    } else if (controlledPage !== 1) {
      onPageChange?.(1);
    }
  };

  const handleSearchChange = (value: string) => {
    if (controlledSearch === undefined) setUncontrolledQuery(value);
    onSearchChange?.(value);
  };

  const handleFilterValuesChange = (next: DataTableFilterValues) => {
    if (controlledFilterValues === undefined) setUncontrolledFilterValues(next);
    onFilterChange?.(next);
  };

  const handleFilterChange = (key: string, value: string) => {
    const next: DataTableFilterValues = { ...activeFilterValues };
    if (value === ALL) delete next[key];
    else next[key] = value;
    handleFilterValuesChange(next);
  };

  const hasActiveFilter =
    activeQuery.trim() !== "" ||
    Object.entries(activeFilterValues).some(([, value]) => value && value !== ALL);

  const resetFilters = () => {
    handleSearchChange("");
    handleFilterValuesChange({});
  };

  const hasToolbar = searchable || (resolvedFilters && resolvedFilters.length > 0) || toolbarActions;
  const colSpan = columns.length + (selectable ? 1 : 0);

  /** Row-checkbox label that identifies the related row. */
  const rowSelectionLabel = (row: T, key: string): string => {
    const base = labels?.selectRow ?? dt.selectRow;
    const firstColumn = columns[0];
    const raw = firstColumn ? cellValue(row, firstColumn) : key;
    const value = String(raw).trim();
    return `${base}: ${value || key}`;
  };

  const handleRowClick = (
    event: React.MouseEvent<HTMLTableRowElement>,
    row: T,
  ) => {
    if (!onRowClick || isInteractiveTarget(event.target)) return;
    onRowClick(row);
  };

  const handleRowKeyDown = (
    event: React.KeyboardEvent<HTMLTableRowElement>,
    row: T,
  ) => {
    if (!onRowClick || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-3", className)}>
      {hasToolbar ? (
        <div className="flex flex-wrap items-center gap-2">
          {searchable ? (
            <SearchField
              value={activeQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder={searchPlaceholder ?? dt.searchPlaceholder}
              containerClassName="w-64"
              aria-label={labels?.searchAria ?? dt.searchAria}
            />
          ) : null}
          {resolvedFilters?.map((filter) => (
            <Select
              key={filter.key}
              value={activeFilterValues[filter.key] || ALL}
              onValueChange={(value) => handleFilterChange(filter.key, value)}
            >
              <SelectTrigger className="w-44" aria-label={labelFilterAria(filter.label)}>
                <SelectValue placeholder={filter.label} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{labelAll(filter.label)}</SelectItem>
                {filter.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
          {hasActiveFilter ? (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              {labels?.resetFilters ?? dt.resetFilters}
            </Button>
          ) : null}
          {toolbarActions ? <div className="ml-auto flex items-center gap-2">{toolbarActions}</div> : null}
        </div>
      ) : null}

      <div
        className={cn(
          "k-panel rounded-lg",
          maxHeight ? "overflow-auto" : "overflow-x-auto overflow-y-hidden",
        )}
        style={maxHeight !== undefined ? { maxHeight } : undefined}
      >
        <table
          className="w-full border-collapse"
          aria-label={caption ? undefined : tableLabel}
          aria-busy={loading || undefined}
        >
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr className="border-b-2 border-border bg-surface-alt text-[11px] uppercase tracking-wider text-content-muted">
              {selectable ? (
                <th scope="col" className="w-10 px-3 py-3">
                  <Checkbox
                    checked={allOnPageSelected}
                    indeterminate={someOnPageSelected}
                    onCheckedChange={toggleAllOnPage}
                    aria-label={labels?.selectAll ?? dt.selectAll}
                  />
                </th>
              ) : null}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    column.sortable === false
                      ? undefined
                      : activeSort?.key === column.key
                        ? activeSort.dir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                  }
                  style={column.width !== undefined ? { width: column.width } : undefined}
                  className={cn(
                    "px-4 py-3 font-semibold",
                    alignClass[column.align ?? "left"],
                    stickyHeader && "sticky top-0 z-10 bg-surface-alt",
                  )}
                >
                  {column.sortable === false ? (
                    <span className="inline-flex items-center gap-1.5">
                      {column.header}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className="inline-flex cursor-pointer select-none items-center gap-1.5 rounded-sm border-0 bg-transparent p-0 font-sans text-[11px] font-semibold uppercase leading-[1.55] tracking-wider text-content-muted transition-colors hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    >
                      {column.header}
                      <SortArrow
                        dir={activeSort?.key === column.key ? activeSort.dir : null}
                      />
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: loadingRows ?? (activePageSize || 3) }, (_, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  {selectable ? (
                    <td className="px-3 py-3">
                      <Skeleton className="h-4 w-4" />
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="px-4 py-10 text-center text-content-muted">
                  {emptyState ?? emptyMessage ?? dt.noData}
                </td>
              </tr>
            ) : (
              paged.map(({ row, key }) => (
                <tr
                  key={key}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={
                    onRowClick ? (event) => handleRowClick(event, row) : undefined
                  }
                  onKeyDown={
                    onRowClick ? (event) => handleRowKeyDown(event, row) : undefined
                  }
                  className={cn(
                    "border-b border-border transition-colors last:border-0 hover:bg-surface-alt",
                    onRowClick &&
                      "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                    rowClassName?.(row),
                  )}
                >
                  {selectable ? (
                    <td
                      className="px-3 py-3"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Checkbox
                        checked={selected.has(key)}
                        onCheckedChange={() => toggleRow(key)}
                        aria-label={rowSelectionLabel(row, key)}
                      />
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "px-4 py-3 font-display text-sm text-content",
                        alignClass[column.align ?? "left"],
                      )}
                    >
                      {column.render
                        ? column.render(row)
                        : String(cellValue(row, column))}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {activePageSize && !loading ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm text-content-muted">
            <span>
              {totalRowCount === 0
                ? (labels?.zeroData ?? dt.zeroData)
                : labelShowing(
                    (currentPage - 1) * activePageSize + 1,
                    Math.min(currentPage * activePageSize, totalRowCount),
                    totalRowCount,
                  )}
            </span>
            {pageSizeOptions?.length ? (
              <label className="flex items-center gap-2">
                <span>{labels?.rows ?? dt.rows}</span>
                <Select
                  value={String(activePageSize)}
                  onValueChange={(value) => handlePageSizeChange(Number(value))}
                >
                  <SelectTrigger
                    className="h-8 w-20"
                    aria-label={labels?.pageSizeAria ?? dt.pageSizeAria}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pageSizeOptions.map((option) => (
                      <SelectItem key={option} value={String(option)}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            ) : null}
          </div>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            className="self-end"
          />
        </div>
      ) : null}
    </div>
  );
}
