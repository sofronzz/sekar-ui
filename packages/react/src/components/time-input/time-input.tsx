"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useOutsideClose } from "../../lib/use-outside";
import { useSekarLocale } from "../../localization";

export interface TimeInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "defaultValue" | "onChange"
  > {
  /** Time value `HH:mm` (controlled). */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Callback when a time is selected (`HH:mm`). */
  onChange?: (value: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

/** Split an `HH:mm` value into hour and minute (falls back to "00"). */
function splitTime(value?: string): { hour: string; minute: string } {
  const [hh = "00", mm = "00"] = (value ?? "").split(":");
  return {
    hour: HOURS.includes(hh) ? hh : "00",
    minute: MINUTES.includes(mm) ? mm : "00",
  };
}

/**
 * Time input with a themed custom picker.
 *
 * Shows hour (00–23) and minute (00–59) columns in a panel styled like the
 * other components. The value uses the `HH:mm` format. Each column is an ARIA
 * listbox with keyboard navigation (ArrowUp/Down, Home/End) and Escape closes
 * the picker and restores focus to the input.
 */
const TimeInputImpl = /* @__PURE__ */ React.forwardRef<HTMLInputElement, TimeInputProps>(
  (
    {
      className,
      id,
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
    const { messages } = useSekarLocale();
    const resolvedPlaceholder = placeholder ?? messages.timeInput.placeholder;
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? "");
    const value = controlled ?? uncontrolled;
    const { hour, minute } = value ? splitTime(value) : { hour: "", minute: "" };

    const [open, setOpen] = React.useState(false);
    const hourLabelId = React.useId();
    const minuteLabelId = React.useId();
    const dialogId = React.useId();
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

    // Focus the selected hour (or 00:00) when the picker opens.
    React.useEffect(() => {
      if (!open) return;
      const node = rootRef.current?.querySelector<HTMLButtonElement>(
        `[data-time-option="hour-${hour || "00"}"]`,
      );
      node?.focus();
    }, [open, hour, rootRef]);

    const commit = (nextHour: string, nextMinute: string) => {
      const next = `${nextHour}:${nextMinute}`;
      if (controlled === undefined) setUncontrolled(next);
      onChange?.(next);
    };

    const closeAndRestore = () => {
      setOpen(false);
      inputRef.current?.focus();
    };

    const handleColumnKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>,
      column: "hour" | "minute",
    ) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const buttons = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="option"]'),
      );
      if (buttons.length === 0) return;
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      let next = current;
      if (event.key === "ArrowDown") next = (current + 1) % buttons.length;
      if (event.key === "ArrowUp") next = (current - 1 + buttons.length) % buttons.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = buttons.length - 1;
      event.preventDefault();
      const target = buttons[next];
      target?.focus();
      if (target) {
        const raw = target.dataset.timeOption ?? "";
        const value = raw.slice(column.length + 1);
        if (column === "hour") commit(value, minute || "00");
        else commit(hour || "00", value);
      }
    };

    const onPopoverKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeAndRestore();
      }
    };

    const display = value ? splitTime(value).hour + ":" + splitTime(value).minute : "";

    return (
      <div ref={rootRef} data-slot="time-input" className={cn("relative", className)}>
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
            aria-controls={open ? dialogId : undefined}
            onClick={() => setOpen((current) => !current)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
                event.preventDefault();
                if (open) closeAndRestore();
                else setOpen(true);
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
          <ClockIcon />
        </div>

        {open ? (
          <div
            id={dialogId}
            role="dialog"
            aria-label={messages.timeInput.dialog}
            onKeyDown={onPopoverKeyDown}
            className="k-panel absolute right-0 top-full z-[var(--k-z-popover)] mt-1 flex gap-1 rounded-md p-2"
          >
            <div className="flex max-h-56 w-16 flex-col gap-0.5 overflow-y-auto pr-1">
              <span
                id={hourLabelId}
                className="px-2 pb-1 font-display text-[10px] font-semibold uppercase tracking-wide text-content-muted"
              >
                {messages.timeInput.hour}
              </span>
              <div
                role="listbox"
                aria-labelledby={hourLabelId}
                onKeyDown={(event) => handleColumnKeyDown(event, "hour")}
                className="flex flex-col gap-0.5"
              >
                {HOURS.map((h) => (
                  <TimeOption
                    key={h}
                    optionId={`hour-${h}`}
                    selected={h === hour}
                    onClick={() => commit(h, minute || "00")}
                  >
                    {h}
                  </TimeOption>
                ))}
              </div>
            </div>
            <div className="flex max-h-56 w-16 flex-col gap-0.5 overflow-y-auto pl-1">
              <span
                id={minuteLabelId}
                className="px-2 pb-1 font-display text-[10px] font-semibold uppercase tracking-wide text-content-muted"
              >
                {messages.timeInput.minute}
              </span>
              <div
                role="listbox"
                aria-labelledby={minuteLabelId}
                onKeyDown={(event) => handleColumnKeyDown(event, "minute")}
                className="flex flex-col gap-0.5"
              >
                {MINUTES.map((m) => (
                  <TimeOption
                    key={m}
                    optionId={`minute-${m}`}
                    selected={m === minute}
                    onClick={() => commit(hour || "00", m)}
                  >
                    {m}
                  </TimeOption>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  },
);
export const TimeInput = /* @__PURE__ */ Object.assign(TimeInputImpl, { displayName: "TimeInput" });


/** One hour/minute option inside the picker. */
function TimeOption({
  optionId,
  selected,
  onClick,
  children,
}: {
  optionId: string;
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      data-time-option={optionId}
      tabIndex={selected ? 0 : -1}
      onClick={onClick}
      className={cn(
        "flex h-8 shrink-0 items-center justify-center rounded-sm border-2 font-display text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
        selected
          ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
          : "border-transparent text-content hover:border-border-strong hover:bg-surface-alt",
      )}
    >
      {children}
    </button>
  );
}

/** Inline clock icon. */
function ClockIcon() {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}
