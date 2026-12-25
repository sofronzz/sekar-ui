"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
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
  /** Kunci unik kolom (dipakai untuk sorting & key). */
  key: string;
  /** Teks header kolom. */
  header: string;
  /** Ambil nilai untuk sorting/teks default. */
  accessor?: (row: T) => string | number;
  /** Render kustom sel. */
  render?: (row: T) => React.ReactNode;
  /** Bisa diurutkan? Default true. */
  sortable?: boolean;
  align?: "left" | "center" | "right";
  /** Sembunyikan kolom dari pencarian global. */
  searchable?: boolean;
  /** Lebar kolom (mis. "160px" atau "20%"). */
  width?: string | number;
}

/** Kolom dan arah sorting aktif. */
export interface DataTableSort {
  /** Kunci kolom yang diurutkan. */
  key: string;
  /** Arah urutan. */
  dir: "asc" | "desc";
}

/**
 * Nilai filter terkontrol: map `key` (dari `DataTableFilter.key`) ke nilai opsi.
 * Key yang tidak ada/`undefined` berarti "semua" (tanpa filter).
 */
export type DataTableFilterValues = Record<string, string | undefined>;

/** Definisi filter berbasis nilai unik pada satu kolom. */
export interface DataTableFilter<T = Record<string, unknown>> {
  /** Kunci kolom yang difilter. */
  key: string;
  /** Label filter (nama kolom). */
  label: string;
  /**
   * Daftar opsi nilai. Jika tidak diisi, opsi diambil otomatis
   * dari nilai unik kolom pada data.
   */
  options?: string[];
  /**
   * Predikat kustom pengganti pencocokan kesamaan.
   * Berguna untuk filter berbasis rentang, awalan, atau parsing khusus.
   */
  match?: (row: T, value: string) => boolean;
}

/** Teks internal DataTable yang bisa dilokalkan. */
export interface DataTableLabels {
  /** Label opsi "semua" pada dropdown filter. */
  all?: (label: string) => string;
  /** aria-label trigger filter. */
  filterAria?: (label: string) => string;
  /** Teks tombol reset filter. */
  resetFilters?: string;
  /** aria-label kolom pencarian. */
  searchAria?: string;
  /** aria-label checkbox header. */
  selectAll?: string;
  /** aria-label checkbox baris. */
  selectRow?: string;
  /** Format ringkasan rentang data di footer. */
  showing?: (from: number, to: number, total: number) => string;
  /** Teks saat data kosong di footer. */
  zeroData?: string;
  /** Label sebelum dropdown jumlah baris. */
  rows?: string;
  /** aria-label dropdown jumlah baris. */
  pageSizeAria?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  className?: string;
  emptyMessage?: string;
  /** Node kustom untuk state kosong (menggantikan `emptyMessage`). */
  emptyState?: React.ReactNode;
  /** Tampilkan pencarian global di toolbar. */
  searchable?: boolean;
  /** Placeholder pencarian. */
  searchPlaceholder?: string;
  /** Filter per kolom (dropdown) di toolbar. */
  filters?: DataTableFilter<T>[];
  /**
   * Nilai pencarian terkontrol. Jika diisi (termasuk string kosong), komponen
   * tidak mengubah state pencarian internal.
   */
  search?: string;
  /** Dipanggil saat nilai pencarian berubah (mode controlled maupun uncontrolled). */
  onSearchChange?: (value: string) => void;
  /**
   * Nilai filter terkontrol per kolom. Jika diisi, komponen tidak mengubah
   * state filter internal. Dalam mode pagination terkontrol, parent sebaiknya
   * mereset `page` saat nilai filter berubah.
   */
  filterValues?: DataTableFilterValues;
  /** Dipanggil saat nilai filter berubah (mode controlled maupun uncontrolled). */
  onFilterChange?: (values: DataTableFilterValues) => void;
  /** Lewati filtering & pencarian lokal; baris dianggap sudah difilter server. */
  manualFiltering?: boolean;
  /** Slot aksi tambahan di sisi kanan toolbar (mis. tombol tambah). */
  toolbarActions?: React.ReactNode;
  /** Tampilkan checkbox seleksi baris. */
  selectable?: boolean;
  /** Callback baris terpilih berubah. */
  onSelectionChange?: (rows: T[]) => void;
  /**
   * Ukuran halaman. Dalam mode controlled page-size (`onPageSizeChange` diisi),
   * nilai ini dipakai sebagai sumber ukuran halaman aktif.
   */
  pageSize?: number;
  /** Opsi ukuran halaman yang bisa dipilih di footer. */
  pageSizeOptions?: number[];
  /**
   * Keadaan sort terkontrol. Jika diisi (termasuk `null` untuk unsorted),
   * komponen tidak pernah mengubah state sort internal.
   */
  sort?: DataTableSort | null;
  /**
   * Dipanggil dengan state sort berikutnya saat pengguna mengaktifkan header
   * sortable (baik mode controlled maupun uncontrolled).
   */
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Urutan awal kolom saat sort tidak dikontrol. */
  defaultSort?: DataTableSort;
  /** Halaman aktif (1-based) saat pagination dikontrol. */
  page?: number;
  /** Dipanggil saat pengguna berpindah halaman. */
  onPageChange?: (page: number) => void;
  /**
   * Dipanggil saat pengguna memilih jumlah baris per halaman. Jika diisi,
   * `pageSize` diperlakukan sebagai terkontrol dan komponen tidak mengubah
   * ukuran halaman internal.
   */
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * Total baris lintas semua halaman. Dipakai untuk menghitung total halaman
   * dalam mode `manualPagination` (default: jumlah baris yang diberikan).
   */
  totalRows?: number;
  /** Lewati sorting lokal; baris dianggap sudah diurutkan oleh server. */
  manualSorting?: boolean;
  /**
   * Lewati pemotongan halaman lokal; baris dianggap sudah berupa halaman aktif
   * dari server. Total halaman dihitung dari `totalRows`.
   */
  manualPagination?: boolean;
  /** Callback saat baris diklik. */
  onRowClick?: (row: T) => void;
  /** Class tambahan per baris. */
  rowClassName?: (row: T) => string | undefined;
  /** Tampilkan skeleton saat data dimuat. */
  loading?: boolean;
  /** Jumlah baris skeleton saat loading (default: pageSize atau 3). */
  loadingRows?: number;
  /** Batasi tinggi area tabel (scroll vertikal di dalam panel). */
  maxHeight?: string | number;
  /** Buat header tetap terlihat saat tabel di-scroll. */
  stickyHeader?: boolean;
  /** Teks internal yang bisa dilokalkan (default: bahasa Indonesia). */
  labels?: DataTableLabels;
  /** Kunci unik baris untuk seleksi (default: index). */
  rowKey?: (row: T, index: number) => string;
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

const ALL = "__all__";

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
 * Baca properti baris secara aman berdasarkan nama kunci.
 *
 * `T` sengaja tidak dibatasi `Record<string, unknown>` agar `interface` tanpa
 * index signature tetap bisa dipakai; nilai dibaca lewat `unknown` lalu
 * divalidasi di pemanggil.
 */
function readRowProperty<T extends object>(row: T, key: string): unknown {
  if (!(key in row)) return undefined;
  return (row as Record<string, unknown>)[key];
}

/** Ambil nilai mentah sel untuk sorting/filtering/pencarian. */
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

/** Bandingkan dua nilai sel; angka dibanding numerik, sisanya localeCompare. */
function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/** Kontrol interaktif yang tidak boleh memicu aksi klik baris. */
const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, [role="button"], [role="checkbox"], [role="switch"], [contenteditable="true"]';

/** Cek apakah target event berada di dalam kontrol interaktif. */
function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null;
}

/**
 * Tabel data Sekar dengan fitur umum.
 *
 * Mendukung sorting client-side, pencarian global, filter per kolom
 * (opsi manual atau otomatis dari data, plus predicate kustom), seleksi
 * baris, paginasi client-side dengan pilihan ukuran halaman, sticky header,
 * klik baris, state kosong kustom, dan state loading (skeleton).
 *
 * Sorting, pagination, pencarian, dan filter dapat dikontrol dari parent
 * (`sort`/`onSortChange`, `page`/`onPageChange`, `pageSize`/`onPageSizeChange`,
 * `search`/`onSearchChange`, `filterValues`/`onFilterChange`) serta mendukung
 * mode server-side (`manualSorting`, `manualPagination`, `manualFiltering`,
 * `totalRows`) tanpa melakukan sorting/pemotongan/filtering ulang terhadap
 * baris yang diberikan.
 */
export function DataTable<T extends object>({
  columns,
  data,
  className,
  emptyMessage = "Tidak ada data",
  emptyState,
  searchable = false,
  searchPlaceholder = "Cari…",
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
  labels,
  rowKey,
}: DataTableProps<T>) {
  const labelAll = labels?.all ?? ((label: string) => `Semua ${label}`);
  const labelFilterAria = labels?.filterAria ?? ((label: string) => `Filter ${label}`);
  const labelShowing =
    labels?.showing ??
    ((from: number, to: number, total: number) =>
      `Menampilkan ${from}–${to} dari ${total} data`);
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
    pageSize ?? pageSizeOptions?.[0] ?? 0,
  );
  React.useEffect(() => {
    if (pageSizeControlled) return;
    setChosenPageSize(pageSize ?? pageSizeOptions?.[0] ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageSize, pageSizeOptionsKey, pageSizeControlled]);

  const activePageSize = pageSizeOptions?.length
    ? pageSizeControlled
      ? (pageSize ?? pageSizeOptions[0] ?? 0)
      : chosenPageSize
    : (pageSize ?? 0);

  /** Baris dengan kunci unik. */
  const entries = React.useMemo(
    () => data.map((row, index) => ({ row, key: rowKey ? rowKey(row, index) : String(index) })),
    [data, rowKey],
  );

  /** Lengkapi opsi filter yang tidak diisi manual dari nilai unik data. */
  const resolvedFilters = React.useMemo(() => {
    if (!filters) return undefined;
    return filters.map((filter) => {
      if (filter.options) return { ...filter, options: filter.options };
      const column = columns.find((c) => c.key === filter.key);
      const unique = Array.from(
        new Set(
          entries
            .map((entry) => String(cellValue(entry.row, column, filter.key)))
            .filter((value) => value !== ""),
        ),
      ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      return { ...filter, options: unique };
    });
  }, [filters, entries, columns]);

  /** Terapkan pencarian + filter kolom (kecuali mode server-side / `manualFiltering`). */
  const filtered = React.useMemo(() => {
    if (manualFiltering) return entries;
    const q = activeQuery.trim().toLowerCase();
    return entries.filter(({ row }) => {
      if (q && searchable) {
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
            const column = columns.find((c) => c.key === filter.key);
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
    searchable,
    resolvedFilters,
    activeFilterValues,
    columns,
  ]);

  /** Terapkan sorting (kecuali mode server-side / `manualSorting`). */
  const sorted = React.useMemo(() => {
    if (!activeSort || manualSorting) return filtered;
    const column = columns.find((c) => c.key === activeSort.key);
    return [...filtered].sort((a, b) => {
      const result = compareValues(
        cellValue(a.row, column, activeSort.key),
        cellValue(b.row, column, activeSort.key),
      );
      return activeSort.dir === "asc" ? result : -result;
    });
  }, [filtered, activeSort, columns, manualSorting]);

  const totalRowCount = manualPagination
    ? (totalRows ?? sorted.length)
    : sorted.length;
  const totalPages = activePageSize
    ? Math.max(1, Math.ceil(totalRowCount / activePageSize))
    : 1;
  const activePage = controlledPage !== undefined ? controlledPage : uncontrolledPage;
  const currentPage = Math.min(Math.max(activePage, 1), totalPages);

  /** Potong sesuai halaman (kecuali mode server-side / `manualPagination`). */
  const paged = React.useMemo(() => {
    if (manualPagination || !activePageSize) return sorted;
    const start = (currentPage - 1) * activePageSize;
    return sorted.slice(start, start + activePageSize);
  }, [sorted, manualPagination, activePageSize, currentPage]);

  // Reset ke halaman 1 saat filter, pencarian, urutan, atau ukuran halaman berubah.
  React.useEffect(() => {
    if (controlledPage === undefined) setUncontrolledPage(1);
  }, [activeQuery, activeFilterValues, activeSort, activePageSize, controlledPage]);

  // Beri tahu parent saat seleksi (atau data) berubah.
  const onSelectionRef = React.useRef(onSelectionChange);
  React.useEffect(() => {
    onSelectionRef.current = onSelectionChange;
  });
  // Simpan signature terakhir agar tidak memanggil parent berulang ketika
  // `entries` berubah identitas (mis. prop `rowKey` berupa inline function).
  const lastSelectionSignatureRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!onSelectionRef.current) return;
    const selectedEntries = entries.filter((entry) => selected.has(entry.key));
    const signature = selectedEntries
      .map((entry) => entry.key)
      .sort()
      .join("\u0000");
    if (lastSelectionSignatureRef.current === signature) return;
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

  /** Label checkbox baris yang mengidentifikasi baris terkait. */
  const rowSelectionLabel = (row: T, key: string): string => {
    const base = labels?.selectRow ?? "Pilih baris";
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
    <div className={cn("flex flex-col gap-3", className)}>
      {hasToolbar ? (
        <div className="flex flex-wrap items-center gap-2">
          {searchable ? (
            <SearchField
              value={activeQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              containerClassName="w-64"
              aria-label={labels?.searchAria ?? "Cari di tabel"}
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
              {labels?.resetFilters ?? "Reset filter"}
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
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-border bg-surface-alt text-[11px] uppercase tracking-wider text-content-muted">
              {selectable ? (
                <th scope="col" className="w-10 px-3 py-3">
                  <Checkbox
                    checked={allOnPageSelected}
                    indeterminate={someOnPageSelected}
                    onCheckedChange={toggleAllOnPage}
                    aria-label={labels?.selectAll ?? "Pilih semua baris di halaman ini"}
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
              Array.from({ length: loadingRows ?? (pageSize || 3) }, (_, i) => (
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
                  {emptyState ?? emptyMessage}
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
                ? (labels?.zeroData ?? "0 data")
                : labelShowing(
                    (currentPage - 1) * activePageSize + 1,
                    Math.min(currentPage * activePageSize, totalRowCount),
                    totalRowCount,
                  )}
            </span>
            {pageSizeOptions?.length ? (
              <label className="flex items-center gap-2">
                <span>{labels?.rows ?? "Baris"}</span>
                <Select
                  value={String(activePageSize)}
                  onValueChange={(value) => handlePageSizeChange(Number(value))}
                >
                  <SelectTrigger
                    className="h-8 w-20"
                    aria-label={labels?.pageSizeAria ?? "Jumlah baris per halaman"}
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
