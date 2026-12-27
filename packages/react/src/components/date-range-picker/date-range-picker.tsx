"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import {
  Calendar,
  addMonths,
  formatISODate,
  parseISODate,
  type CalendarRange,
} from "../calendar/calendar";

/** A selected start/end ISO date pair. */
export type DateRange = CalendarRange;

export interface DateRangePickerProps {
  /** Selected range (controlled). */
  value?: DateRange;
  /** Initial range (uncontrolled). */
  defaultValue?: DateRange;
  /** Called when the range changes. */
  onChange?: (range: DateRange) => void;
  /** Placeholder when no date is selected. */
  placeholder?: string;
  /** Disable the control. */
  disabled?: boolean;
  /** Form field name; emits `${name}-start` and `${name}-end` hidden inputs. */
  name?: string;
  /** Earliest selectable ISO date. */
  min?: string;
  /** Latest selectable ISO date. */
  max?: string;
  /**
   * Accessible label for the trigger. When omitted the trigger's visible value
   * (or placeholder) becomes its accessible name.
   */
  ariaLabel?: string;
  /** Accessible label for the popover dialog. */
  dialogLabel?: string;
  className?: string;
}

/**
 * Date range picker with a popover containing two side-by-side calendars.
 * Selection works like most range pickers: choose a start date, then an end
 * date (reversed order is normalized). Closing mid-selection keeps the single
 * start date until a new selection starts.
 */
const DateRangePickerImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, DateRangePickerProps>(
  (
    {
      value: controlledValue,
      defaultValue,
      onChange,
      placeholder,
      disabled = false,
      name,
      min,
      max,
      ariaLabel,
      dialogLabel,
      className,
    },
    ref,
  ) => {
    const intl = useSekarLocale();
    const { messages } = intl;
    const [internalValue, setInternalValue] = React.useState<DateRange>(defaultValue ?? {});
    const range = controlledValue ?? internalValue;

    const [open, setOpen] = React.useState(false);

    const baseMonth = React.useMemo(() => {
      const parsed = parseISODate(range.start) ?? new Date();
      return new Date(parsed.getFullYear(), parsed.getMonth(), 1);
    }, [range.start]);

    const initialMonth = React.useMemo(
      () => baseMonth,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [],
    );
    const [leftMonth, setLeftMonth] = React.useState(initialMonth);
    const [rightMonth, setRightMonth] = React.useState(() => addMonths(initialMonth, 1));

    const applyRange = (next: DateRange) => {
      if (controlledValue === undefined) setInternalValue(next);
      onChange?.(next);
    };

    const handleLeftMonthChange = (monthISO: string) => {
      const next = parseISODate(monthISO);
      if (!next) return;
      const normalized = new Date(next.getFullYear(), next.getMonth(), 1);
      setLeftMonth(normalized);
      if (normalized >= rightMonth) setRightMonth(addMonths(normalized, 1));
    };

    const handleRightMonthChange = (monthISO: string) => {
      const next = parseISODate(monthISO);
      if (!next) return;
      const normalized = new Date(next.getFullYear(), next.getMonth(), 1);
      setRightMonth(normalized);
      if (normalized <= leftMonth) setLeftMonth(addMonths(normalized, -1));
    };

    const handleSelect = (iso: string) => {
      const { start, end } = range;
      if (!start || (start && end)) {
        applyRange({ start: iso });
        return;
      }
      if (iso < start) applyRange({ start: iso, end: start });
      else applyRange({ start, end: iso });
    };

    const formatDisplay = (iso?: string) => {
      if (!iso) return "";
      const date = parseISODate(iso);
      return date ? intl.date.formatDate(date) : "";
    };

    const startText = formatDisplay(range.start);
    const endText = formatDisplay(range.end);
    const display = startText && endText ? `${startText} – ${endText}` : startText || endText;
    const resolvedPlaceholder = placeholder ?? messages.dateInput.placeholder;

    return (
      <div data-slot="date-range-picker" className={cn("relative", className)}>
        {name ? (
          <>
            <input type="hidden" name={`${name}-start`} value={range.start ?? ""} />
            <input type="hidden" name={`${name}-end`} value={range.end ?? ""} />
          </>
        ) : null}
        <Popover
          open={open}
          onOpenChange={(next) => {
            if (disabled) return;
            setOpen(next);
            if (next) {
              // Jump the visible months to the selected range start when opening.
              const base = parseISODate(range.start) ?? new Date();
              const normalized = new Date(base.getFullYear(), base.getMonth(), 1);
              setLeftMonth(normalized);
              setRightMonth(addMonths(normalized, 1));
            }
          }}
        >
          <PopoverTrigger asChild>
            <button
              ref={ref}
              type="button"
              disabled={disabled}
              data-slot="date-range-picker-trigger"
              aria-label={ariaLabel}
              className="k-panel-alt flex h-10 w-full items-center gap-2 rounded-md px-3 text-left font-display text-sm text-content transition-[box-shadow,border-color] focus-visible:border-accent-strong focus-visible:shadow-pop-lg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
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
              <span
                className={cn(
                  "min-w-0 flex-1 truncate",
                  display ? "text-content" : "text-content-muted",
                )}
              >
                {display || resolvedPlaceholder}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            aria-label={dialogLabel ?? messages.dateInput.dialog}
            className="w-auto max-w-[calc(100vw-2rem)] p-3"
          >
            <div className="flex flex-col gap-4 sm:flex-row">
              <Calendar
                month={formatISODate(leftMonth)}
                onMonthChange={handleLeftMonthChange}
                range={{ start: range.start, end: range.end }}
                onChange={handleSelect}
                min={min}
                max={max}
                ariaLabel={dialogLabel ?? messages.dateInput.dialog}
              />
              <div className="hidden sm:block sm:w-px sm:bg-border" aria-hidden />
              <Calendar
                month={formatISODate(rightMonth)}
                onMonthChange={handleRightMonthChange}
                range={{ start: range.start, end: range.end }}
                onChange={handleSelect}
                min={min}
                max={max}
                ariaLabel={dialogLabel ?? messages.dateInput.dialog}
                className="hidden sm:block"
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
export const DateRangePicker = /* @__PURE__ */ Object.assign(DateRangePickerImpl, { displayName: "DateRangePicker" });

