"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

/** One option for Combobox. */
export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  /** Selectable options. */
  options: ComboboxOption[];
  /** Selected value (controlled). */
  value?: string;
  /** Callback when an option is selected. */
  onChange?: (value: string) => void;
  /** Input placeholder. */
  placeholder?: string;
  /** Message shown when the search returns no options. */
  emptyMessage?: string;
  /** Class name for the wrapper. */
  className?: string;
  /** Disable the input. */
  disabled?: boolean;
  /** Input id (for Label). */
  id?: string;
  /** Accessibility label. */
  "aria-label"?: string;
}

/** Inline chevron-down icon (no icon dependency). */
function ChevronDown() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0 text-content-muted"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Searchable select (combobox).
 *
 * A text input with a filtered option list; supports keyboard navigation
 * (arrows, Enter, Escape) and closes on outside click.
 */
export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value,
      onChange,
      placeholder = "Search…",
      emptyMessage = "No results",
      className,
      disabled,
      id,
      "aria-label": ariaLabel,
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const [active, setActive] = React.useState(0);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    const selected = options.find((option) => option.value === value);

    const filtered = React.useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return options;
      return options.filter(
        (option) =>
          option.label.toLowerCase().includes(q) || option.value.toLowerCase().includes(q),
      );
    }, [options, query]);

    React.useEffect(() => {
      if (!open) return;
      const onPointerDown = (event: PointerEvent) => {
        if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
          setOpen(false);
          setQuery("");
        }
      };
      document.addEventListener("pointerdown", onPointerDown);
      return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    const choose = (option: ComboboxOption) => {
      onChange?.(option.value);
      setOpen(false);
      setQuery("");
      setActive(0);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
        setActive((current) => Math.min(current + 1, Math.max(filtered.length - 1, 0)));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((current) => Math.max(current - 1, 0));
      } else if (event.key === "Enter" && open) {
        event.preventDefault();
        const option = filtered[active];
        if (option) choose(option);
      } else if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };

    return (
      <div ref={rootRef} className={cn("relative", className)}>
        <div className="k-panel-alt flex h-10 items-center gap-2 rounded-md px-3 transition-[box-shadow,border-color] duration-150 focus-within:border-accent-strong focus-within:shadow-pop-lg">
          <input
            ref={(node) => {
              inputRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabel}
            aria-autocomplete="list"
            disabled={disabled}
            value={open ? query : selected?.label ?? ""}
            placeholder={selected?.label ?? placeholder}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent font-display text-sm text-content outline-none placeholder:text-content-muted disabled:cursor-not-allowed disabled:opacity-50"
          />
          <ChevronDown />
        </div>

        {open ? (
          <div
            role="listbox"
            className="k-panel absolute left-0 right-0 top-full z-[var(--k-z-overlay)] mt-1 max-h-60 overflow-y-auto rounded-md p-1"
          >
            {filtered.length === 0 ? (
              <p className="px-2.5 py-2 text-sm text-content-muted">{emptyMessage}</p>
            ) : (
              filtered.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = index === active;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onPointerEnter={() => setActive(index)}
                    onClick={() => choose(option)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left font-display text-sm transition-colors",
                      isSelected ? "text-accent-alt" : "text-content",
                      isActive && "bg-surface-alt",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected ? <span aria-hidden>✓</span> : null}
                  </button>
                );
              })
            )}
          </div>
        ) : null}
      </div>
    );
  },
);
Combobox.displayName = "Combobox";
