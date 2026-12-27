"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useOutsideClose } from "../../lib/use-outside";
import { useSekarLocale } from "../../localization";

export interface DateInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "defaultValue" | "onChange"
  > {
  /** ISO date value `yyyy-mm-dd` (controlled). */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Callback when a date is selected (ISO `yyyy-mm-dd`). */
  onChange?: (value: string) => void;
}

/**
 * Date input with a themed custom calendar.
 *
 * The value uses the ISO `yyyy-mm-dd` format so it is easy to send to an API,
 * while the display uses `dd / mm / yyyy`. When a `name` is provided, the ISO
 * value is submitted through a hidden input.
 *
 * The calendar follows the WAI-ARIA datepicker grid pattern: roving tabindex,
 * arrow/Home/End/PageUp/PageDown navigation, `aria-selected` on the active day,
 * `aria-current="date"` on today, and focus restoration to the input on
 * selection or Escape.
 */
const DateInputImpl = /* @__PURE__ */ React.forwardRef<HTMLInputElement, DateInputProps>(
  (
    {
      className,
      id,
      name,
      value: controlled,
      defaultValue,
      onChange,
      disabled,
      placeholder,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const intl = useSekarLocale();
    const { messages } = intl;
    const resolvedPlaceholder = placeholder ?? messages.dateInput.placeholder;
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? "");
    const value = controlled ?? uncontrolled;

    const today = React.useMemo(() => new Date(), []);
    const todayISO = toISO(today);

    const [open, setOpen] = React.useState(false);
    // Popover position: shift left / up when there is not enough room on the right/bottom.
    const [alignEnd, setAlignEnd] = React.useState(false);
    const [dropUp, setDropUp] = React.useState(false);
    const [view, setView] = React.useState(() => {
      const parsed = parseISO(value);
      return new Date(parsed?.getFullYear() ?? today.getFullYear(), parsed?.getMonth() ?? today.getMonth(), 1);
    });
    const [focusedISO, setFocusedISO] = React.useState(value || todayISO);

    const monthLabelId = React.useId();
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    const dismiss = React.useCallback(() => setOpen(false), []);
    const rootRef = useOutsideClose<HTMLDivElement>(open, dismiss, { escape: false });

    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const reposition = React.useCallback(() => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popoverWidth = 272;
      const popoverHeight = 340;
      setAlignEnd(rect.left + popoverWidth > window.innerWidth - 8);
      setDropUp(rect.bottom + popoverHeight > window.innerHeight - 8 && rect.top > popoverHeight);
    }, [rootRef]);

    // Reposition on open and while open when the viewport changes.
    React.useEffect(() => {
      if (!open) return;
      reposition();
      window.addEventListener("resize", reposition);
      window.addEventListener("scroll", reposition, true);
      return () => {
        window.removeEventListener("resize", reposition);
        window.removeEventListener("scroll", reposition, true);
      };
    }, [open, reposition]);

    // Move focus into the calendar grid when opened and keep focus on the active day.
    React.useEffect(() => {
      if (!open) return;
      const node = rootRef.current?.querySelector<HTMLButtonElement>(
        `[data-day-iso="${focusedISO}"]`,
      );
      node?.focus();
    }, [open, focusedISO, view, rootRef]);

    const openPicker = () => {
      if (disabled) return;
      const parsed = parseISO(value);
      const base = parsed ?? today;
      setView(new Date(base.getFullYear(), base.getMonth(), 1));
      setFocusedISO(parsed ? toISO(parsed) : todayISO);
      setOpen(true);
    };

    const closeAndRestore = () => {
      setOpen(false);
      inputRef.current?.focus();
    };

    const displayDate = parseISO(value);
    const display = displayDate ? intl.date.formatDate(displayDate) : "";

    const commit = (iso: string) => {
      if (controlled === undefined) setUncontrolled(iso);
      onChange?.(iso);
      setOpen(false);
      inputRef.current?.focus();
    };

    const shiftMonth = (delta: number) => {
      setView((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
    };

    const moveFocus = (nextDate: Date) => {
      setFocusedISO(toISO(nextDate));
      if (
        nextDate.getMonth() !== view.getMonth() ||
        nextDate.getFullYear() !== view.getFullYear()
      ) {
        setView(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
      }
    };

    const onGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const current = parseISO(focusedISO) ?? today;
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
        case "Home":
          next = addDays(current, -current.getDay());
          break;
        case "End":
          next = addDays(current, 6 - current.getDay());
          break;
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

    const onPopoverKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeAndRestore();
      }
    };

    const rows = React.useMemo(
      () => buildWeeks(view, intl.date.firstDayOfWeek),
      [view, intl.date.firstDayOfWeek],
    );
    const weekdayHeaders = React.useMemo(
      () =>
        Array.from({ length: 7 }, (_, i) => {
          const index = (intl.date.firstDayOfWeek + i) % 7;
          return {
            short: intl.date.weekdaysShort[index] ?? "",
            long: intl.date.weekdaysLong[index] ?? "",
          };
        }),
      [intl.date.firstDayOfWeek, intl.date.weekdaysShort, intl.date.weekdaysLong],
    );

    return (
      <div ref={rootRef} data-slot="date-input" className={cn("relative", className)}>
        <div
          className={cn(
            "k-panel-alt flex h-10 items-center gap-2 rounded-md px-3 transition-[box-shadow,border-color] duration-150 focus-within:border-accent-strong focus-within:shadow-pop-lg",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <input
            ref={setInputRef}
            id={id}
            readOnly
            disabled={disabled}
            placeholder={resolvedPlaceholder}
            value={display}
            aria-label={ariaLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => {
              if (open) setOpen(false);
              else openPicker();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
                event.preventDefault();
                if (open) closeAndRestore();
                else openPicker();
              } else if (event.key === "Escape" && open) {
                event.preventDefault();
                closeAndRestore();
              }
            }}
            className={cn(
              "min-w-0 flex-1 cursor-pointer bg-transparent font-display text-sm outline-none placeholder:text-content-muted",
              display ? "text-content" : "text-content-muted",
            )}
            {...props}
          />
          {name ? <input type="hidden" name={name} value={value} /> : null}
          <CalendarIcon />
        </div>

        {open ? (
          <div
            role="dialog"
            aria-label={messages.dateInput.dialog}
            onKeyDown={onPopoverKeyDown}
            className={cn(
              "k-panel absolute z-[var(--k-z-popover)] w-64 rounded-md p-2",
              alignEnd ? "right-0" : "left-0",
              dropUp ? "bottom-full mb-1" : "top-full mt-1",
            )}
          >
            <div className="flex items-center justify-between px-1 pb-2">
              <NavButton label={messages.dateInput.previousMonth} onClick={() => shiftMonth(-1)} dir="left" />
              <span
                id={monthLabelId}
                aria-live="polite"
                aria-atomic="true"
                className="font-display text-sm font-bold text-content"
              >
                {intl.date.months[view.getMonth()]} {view.getFullYear()}
              </span>
              <NavButton label={messages.dateInput.nextMonth} onClick={() => shiftMonth(1)} dir="right" />
            </div>

            <div role="grid" aria-labelledby={monthLabelId} onKeyDown={onGridKeyDown}>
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
                    const iso = toISO(cell.date);
                    const selected = iso === value;
                    const isToday = iso === todayISO;
                    const isFocused = iso === focusedISO;
                    return (
                      <div key={iso} role="gridcell" aria-selected={selected}>
                        <button
                          type="button"
                          data-day-iso={iso}
                          tabIndex={isFocused ? 0 : -1}
                          aria-label={`${cell.date.getDate()} ${intl.date.months[cell.date.getMonth()]} ${cell.date.getFullYear()}`}
                          aria-current={isToday ? "date" : undefined}
                          onClick={() => commit(iso)}
                          className={cn(
                            "flex h-8 w-full items-center justify-center rounded-sm border-2 font-display text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                            selected
                              ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
                              : "border-transparent text-content hover:border-border-strong hover:bg-surface-alt",
                            !cell.inMonth && "text-content-muted opacity-45",
                            isToday && !selected && "border-border-strong",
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
        ) : null}
      </div>
    );
  },
);
export const DateInput = /* @__PURE__ */ Object.assign(DateInputImpl, { displayName: "DateInput" });


/* ============================ Internal helpers ============================ */

/** Convert a `Date` to ISO `yyyy-mm-dd` (local time). */
function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Return a new date moved by `days`. */
function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Return a new date moved by `months`, clamping the day of month. */
function addMonths(date: Date, months: number): Date {
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + months;
  const first = new Date(targetYear, targetMonth, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(
    first.getFullYear(),
    first.getMonth(),
    Math.min(date.getDate(), lastDay),
  );
}

/** Parse an ISO `yyyy-mm-dd` string strictly into a local `Date`, or null. */
function parseISO(value?: string): Date | null {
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

/** Build 42 cells (6 weeks) grouped into weeks of 7, honoring the locale week start. */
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
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

/** Month navigation button (chevron). */
function NavButton({
  label,
  onClick,
  dir,
}: {
  label: string;
  onClick: () => void;
  dir: "left" | "right";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-sm border-2 border-transparent text-content-muted transition-colors hover:border-border-strong hover:bg-surface-alt hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir === "left" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
      </svg>
    </button>
  );
}

/** Inline calendar icon in the input. */
function CalendarIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0 text-content-muted"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </svg>
  );
}
