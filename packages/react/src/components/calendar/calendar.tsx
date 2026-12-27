"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/* ============================ Date helpers ============================ */

/** Convert a `Date` to local ISO `yyyy-mm-dd`. */
export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parse a strict ISO `yyyy-mm-dd` string into a local `Date`, or `null`. */
export function parseISODate(value?: string): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(y, m - 1, d);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

/** Return a new date moved by `days`. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Return a new date moved by `months`, clamping the day of month. */
export function addMonths(date: Date, months: number): Date {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(
    first.getFullYear(),
    first.getMonth(),
    Math.min(date.getDate(), lastDay),
  );
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Build 42 cells (6 weeks) honoring the locale week start. */
function buildWeeks(view: Date, firstDayOfWeek: number): { date: Date; inMonth: boolean }[][] {
  const year = view.getFullYear();
  const month = view.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const offset = (firstWeekday - firstDayOfWeek + 7) % 7;
  const start = new Date(year, month, 1 - offset);
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { date, inMonth: date.getMonth() === month };
  });
  const weeks: { date: Date; inMonth: boolean }[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/* ============================ Calendar ============================ */

/** A selected date range (ISO `yyyy-mm-dd`). */
export interface CalendarRange {
  start?: string;
  end?: string;
}

export interface CalendarProps {
  /** Selected ISO date (controlled). */
  value?: string;
  /** Initial selected ISO date (uncontrolled). */
  defaultValue?: string;
  /** Called with the ISO date when a day is selected. */
  onChange?: (iso: string) => void;
  /** Visible month as an ISO date (controlled; any day of the month). */
  month?: string;
  /** Initial visible month (uncontrolled). */
  defaultMonth?: string;
  /** Called with the first day of the visible month (`yyyy-mm-01`). */
  onMonthChange?: (monthISO: string) => void;
  /** Earliest selectable ISO date. */
  min?: string;
  /** Latest selectable ISO date. */
  max?: string;
  /** Predicate for disabling individual days. */
  isDateDisabled?: (iso: string) => boolean;
  /** First day of the week (0 = Sunday … 6 = Saturday). Defaults to locale. */
  weekStartsOn?: number;
  /** Show days from adjacent months. Default `true`. */
  showOutsideDays?: boolean;
  /** Disable the whole calendar. */
  disabled?: boolean;
  /** Visual range highlight (used by DateRangePicker). */
  range?: CalendarRange;
  /** Accessible label for the calendar grid. */
  ariaLabel?: string;
  className?: string;
  id?: string;
}

/**
 * Accessible month calendar following the WAI-ARIA datepicker grid pattern:
 * roving tabindex, Arrow/Home/End/PageUp/PageDown navigation, `aria-selected`
 * on the selected day, `aria-current="date"` on today, and locale-aware month
 * names and week start.
 */
const CalendarImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, CalendarProps>(
  (
    {
      value: controlledValue,
      defaultValue,
      onChange,
      month: controlledMonth,
      defaultMonth,
      onMonthChange,
      min,
      max,
      isDateDisabled,
      weekStartsOn,
      showOutsideDays = true,
      disabled = false,
      range,
      ariaLabel,
      className,
      id,
    },
    ref,
  ) => {
    const intl = useSekarLocale();
    const firstDayOfWeek = weekStartsOn ?? intl.date.firstDayOfWeek;

    const today = React.useMemo(() => new Date(), []);
    const todayISO = formatISODate(today);

    const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
    const value = controlledValue ?? internalValue;

    const initialView = React.useMemo(() => {
      const parsed =
        parseISODate(controlledMonth) ??
        parseISODate(value) ??
        parseISODate(defaultMonth) ??
        today;
      return startOfMonth(parsed);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [internalView, setInternalView] = React.useState(initialView);
    const view = parseISODate(controlledMonth)
      ? startOfMonth(parseISODate(controlledMonth)!)
      : internalView;

    const [focusedISO, setFocusedISO] = React.useState(() => {
      const parsed = parseISODate(value);
      if (parsed) return formatISODate(parsed);
      const sameMonth =
        today.getFullYear() === initialView.getFullYear() &&
        today.getMonth() === initialView.getMonth();
      return sameMonth ? todayISO : formatISODate(initialView);
    });
    const monthLabelId = React.useId();
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // Keep DOM focus on the roving day after keyboard navigation.
    React.useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const active = document.activeElement;
      if (!active || !root.contains(active)) return;
      const node = root.querySelector<HTMLButtonElement>(
        `[data-day-iso="${focusedISO}"]`,
      );
      if (node && node !== active) node.focus();
    }, [focusedISO, view]);

    const setView = React.useCallback(
      (next: Date) => {
        const monthStart = startOfMonth(next);
        if (!controlledMonth) setInternalView(monthStart);
        onMonthChange?.(formatISODate(monthStart));
      },
      [controlledMonth, onMonthChange],
    );

    const isDisabledISO = React.useCallback(
      (iso: string) => {
        if (disabled) return true;
        if (min && iso < min) return true;
        if (max && iso > max) return true;
        return isDateDisabled?.(iso) ?? false;
      },
      [disabled, min, max, isDateDisabled],
    );

    const commit = (iso: string) => {
      if (isDisabledISO(iso)) return;
      if (controlledValue === undefined) setInternalValue(iso);
      onChange?.(iso);
    };

    const shiftMonth = (delta: number) => {
      const current = parseISODate(focusedISO) ?? view;
      const lastDay = new Date(view.getFullYear(), view.getMonth() + delta + 1, 0).getDate();
      const nextDay = Math.min(current.getDate(), lastDay);
      const nextView = new Date(view.getFullYear(), view.getMonth() + delta, 1);
      setView(nextView);
      setFocusedISO(formatISODate(new Date(nextView.getFullYear(), nextView.getMonth(), nextDay)));
    };

    const moveFocus = (nextDate: Date) => {
      const iso = formatISODate(nextDate);
      setFocusedISO(iso);
      if (
        nextDate.getMonth() !== view.getMonth() ||
        nextDate.getFullYear() !== view.getFullYear()
      ) {
        setView(startOfMonth(nextDate));
      }
    };

    const onGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const current = parseISODate(focusedISO) ?? today;
      let next: Date | null = null;
      switch (event.key) {
        case "ArrowLeft":
          next = addDays(current, -1);
          break;
        case "ArrowRight":
          next = addDays(current, 1);
          break;
        case "ArrowUp":
          next = addDays(current, -7);
          break;
        case "ArrowDown":
          next = addDays(current, 7);
          break;
        case "Home": {
          const offset = (current.getDay() - firstDayOfWeek + 7) % 7;
          next = addDays(current, -offset);
          break;
        }
        case "End": {
          const offset = (current.getDay() - firstDayOfWeek + 7) % 7;
          next = addDays(current, 6 - offset);
          break;
        }
        case "PageUp":
          next = addMonths(current, -1);
          break;
        case "PageDown":
          next = addMonths(current, 1);
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          commit(focusedISO);
          return;
        default:
          return;
      }
      event.preventDefault();
      if (next) moveFocus(next);
    };

    const rows = React.useMemo(
      () => buildWeeks(view, firstDayOfWeek),
      [view, firstDayOfWeek],
    );
    const weekdayHeaders = React.useMemo(
      () =>
        Array.from({ length: 7 }, (_, i) => {
          const index = (firstDayOfWeek + i) % 7;
          return {
            short: intl.date.weekdaysShort[index] ?? "",
            long: intl.date.weekdaysLong[index] ?? "",
          };
        }),
      [firstDayOfWeek, intl.date.weekdaysShort, intl.date.weekdaysLong],
    );

    const rangeStart = range?.start;
    const rangeEnd = range?.end;

    return (
      <div
        ref={setRootRef}
        id={id}
        data-slot="calendar"
        className={cn("w-64 rounded-md", className)}
      >
        <div className="flex items-center justify-between px-1 pb-2">
          <button
            type="button"
            aria-label={intl.messages.dateInput.previousMonth}
            disabled={disabled}
            onClick={() => shiftMonth(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-sm border-2 border-transparent text-content-muted transition-colors hover:border-border-strong hover:bg-surface-alt hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong disabled:pointer-events-none disabled:opacity-50"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
          <span
            id={monthLabelId}
            aria-live="polite"
            aria-atomic="true"
            className="font-display text-sm font-bold text-content"
          >
            {intl.date.months[view.getMonth()]} {view.getFullYear()}
          </span>
          <button
            type="button"
            aria-label={intl.messages.dateInput.nextMonth}
            disabled={disabled}
            onClick={() => shiftMonth(1)}
            className="flex h-8 w-8 items-center justify-center rounded-sm border-2 border-transparent text-content-muted transition-colors hover:border-border-strong hover:bg-surface-alt hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong disabled:pointer-events-none disabled:opacity-50"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>

        <div
          role="grid"
          aria-labelledby={ariaLabel ? undefined : monthLabelId}
          aria-label={ariaLabel}
          onKeyDown={onGridKeyDown}
        >
          <div role="row" className="grid grid-cols-7 gap-0.5 pb-1">
            {weekdayHeaders.map((day, index) => (
              <span
                key={index}
                role="columnheader"
                aria-label={day.long}
                className="text-center font-display text-[10px] font-semibold uppercase tracking-wide text-content-muted"
              >
                {day.short}
              </span>
            ))}
          </div>

          {rows.map((week, weekIndex) => (
            <div key={weekIndex} role="row" className="grid grid-cols-7 gap-0.5">
              {week.map((cell) => {
                const iso = formatISODate(cell.date);
                if (!cell.inMonth && !showOutsideDays) {
                  return <div key={iso} role="gridcell" aria-hidden="true" />;
                }
                const selected = iso === value;
                const isRangeStart = rangeStart === iso;
                const isRangeEnd = rangeEnd === iso;
                const inRange =
                  Boolean(rangeStart && rangeEnd) && iso > (rangeStart ?? "") && iso < (rangeEnd ?? "");
                const isToday = iso === todayISO;
                const isFocused = iso === focusedISO;
                const dayDisabled = isDisabledISO(iso);
                const accentCell = selected || isRangeStart || isRangeEnd;

                return (
                  <div key={iso} role="gridcell" aria-selected={accentCell || inRange}>
                    <button
                      type="button"
                      data-day-iso={iso}
                      tabIndex={isFocused ? 0 : -1}
                      disabled={dayDisabled}
                      aria-label={`${cell.date.getDate()} ${intl.date.months[cell.date.getMonth()]} ${cell.date.getFullYear()}`}
                      aria-current={isToday ? "date" : undefined}
                      onClick={() => commit(iso)}
                      className={cn(
                        "flex h-8 w-full items-center justify-center rounded-sm border-2 font-display text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                        accentCell
                          ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
                          : inRange
                            ? "border-transparent bg-accent-soft text-content"
                            : "border-transparent text-content hover:border-border-strong hover:bg-surface-alt",
                        !cell.inMonth && "text-content-muted opacity-45",
                        isToday && !accentCell && "border-border-strong",
                        dayDisabled && "pointer-events-none opacity-40",
                      )}
                    >
                      {cell.date.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  },
);
export const Calendar = /* @__PURE__ */ Object.assign(CalendarImpl, { displayName: "Calendar" });

