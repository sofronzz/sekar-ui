"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useOutsideClose } from "../../lib/use-outside";
import { useSekarLocale } from "../../localization";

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
  /** Form field name (submits the selected value through a hidden input). */
  name?: string;
  /** Accessibility label. */
  "aria-label"?: string;
  /** Id of the element that labels the input. */
  "aria-labelledby"?: string;
  /** Id of the element that describes the input. */
  "aria-describedby"?: string;
  /** Marks the input as invalid. */
  "aria-invalid"?: boolean | "true" | "false";
  /** Marks the input as required. */
  "aria-required"?: boolean | "true" | "false";
  /** Fired when the input loses focus. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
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
 * (arrows, Home/End, Enter, Escape) with `aria-activedescendant` while focus
 * stays in the input, and closes on outside click or blur.
 */
const ComboboxImpl = /* @__PURE__ */ React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value,
      onChange,
      placeholder,
      emptyMessage,
      className,
      disabled,
      id,
      name,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
      onBlur,
    },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    const resolvedPlaceholder = placeholder ?? messages.combobox.placeholder;
    const resolvedEmptyMessage = emptyMessage ?? messages.combobox.empty;
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const [active, setActive] = React.useState(0);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const listboxId = React.useId();

    const selected = options.find((option) => option.value === value);

    const close = React.useCallback(() => {
      setOpen(false);
      setQuery("");
    }, []);
    const rootRef = useOutsideClose<HTMLDivElement>(open, close, { escape: false });

    const filtered = React.useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return options;
      return options.filter(
        (option) =>
          option.label.toLowerCase().includes(q) || option.value.toLowerCase().includes(q),
      );
    }, [options, query]);

    // Keep the active option inside the filtered range.
    React.useEffect(() => {
      setActive((current) => Math.min(current, Math.max(filtered.length - 1, 0)));
    }, [filtered.length]);

    const choose = (option: ComboboxOption) => {
      onChange?.(option.value);
      close();
      setActive(0);
      inputRef.current?.focus();
    };

    const optionId = (index: number) => `${listboxId}-option-${index}`;
    const activeOption = open ? filtered[active] : undefined;

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(0);
        } else {
          setActive((current) => Math.min(current + 1, Math.max(filtered.length - 1, 0)));
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(Math.max(filtered.length - 1, 0));
        } else {
          setActive((current) => Math.max(current - 1, 0));
        }
      } else if (event.key === "Home" && open) {
        event.preventDefault();
        setActive(0);
      } else if (event.key === "End" && open) {
        event.preventDefault();
        setActive(Math.max(filtered.length - 1, 0));
      } else if (event.key === "Enter" && open) {
        event.preventDefault();
        const option = filtered[active];
        if (option) choose(option);
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    };

    const displayValue = open && query !== "" ? query : (selected?.label ?? "");

    return (
      <div ref={rootRef} data-slot="combobox" className={cn("relative", className)}>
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
            aria-controls={listboxId}
            aria-activedescendant={activeOption ? optionId(active) : undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            aria-required={ariaRequired}
            aria-autocomplete="list"
            autoComplete="off"
            disabled={disabled}
            value={displayValue}
            placeholder={resolvedPlaceholder}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onBlur={(event) => {
              onBlur?.(event);
              const next = event.relatedTarget as Node | null;
              if (!next || !rootRef.current?.contains(next)) close();
            }}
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
        {name ? <input type="hidden" name={name} value={value ?? ""} /> : null}

        {open ? (
          <div
            id={listboxId}
            role="listbox"
            className="k-panel absolute left-0 right-0 top-full z-[var(--k-z-popover)] mt-1 max-h-60 overflow-y-auto rounded-md p-1"
          >
            {filtered.length === 0 ? (
              <p className="px-2.5 py-2 text-sm text-content-muted">{resolvedEmptyMessage}</p>
            ) : (
              filtered.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = index === active;
                return (
                  <div
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onPointerEnter={() => setActive(index)}
                    onClick={() => choose(option)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-sm px-2.5 py-2 text-left font-display text-sm transition-colors",
                      isSelected ? "text-accent-alt" : "text-content",
                      isActive && "bg-surface-alt",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected ? <span aria-hidden>✓</span> : null}
                  </div>
                );
              })
            )}
          </div>
        ) : null}
      </div>
    );
  },
);
export const Combobox = /* @__PURE__ */ Object.assign(ComboboxImpl, { displayName: "Combobox" });

