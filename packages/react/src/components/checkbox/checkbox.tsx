"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

export interface CheckboxProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "type"> {
  /** Controlled value. */
  checked?: boolean;
  /** Initial value when uncontrolled. */
  defaultChecked?: boolean;
  /** Half-checked state (for "select all"). */
  indeterminate?: boolean;
  /** Callback when the state changes. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Form field name. When provided, a hidden input submits the value while
   * checked (using `value`, default `"on"`).
   */
  name?: string;
  /** Submitted value when checked. Default `"on"`. */
  value?: string;
  /** Marks the checkbox as required for form validation. */
  required?: boolean;
}

/** Convert a checkbox value prop to a string (undefined -> "on"). */
function formValue(value: string | number | readonly string[] | undefined): string {
  return value === undefined ? "on" : String(value);
}

/** Inline check icon. */
function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}

/**
 * Sekar Checkbox — an ink-bordered box with a pop shadow and 10px corners.
 *
 * Supports `checked` / `indeterminate` states and uses
 * `<button role="checkbox">` so it is keyboard accessible.
 */
const CheckboxImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      className,
      checked: controlled,
      defaultChecked = false,
      indeterminate = false,
      onCheckedChange,
      onClick,
      disabled,
      name,
      value,
      required,
      ...props
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
    const isChecked = controlled ?? uncontrolled;

    return (
      <>
        <button
          ref={ref}
          type="button"
          role="checkbox"
          data-slot="checkbox"
          aria-checked={indeterminate ? "mixed" : isChecked}
          aria-required={required || undefined}
          data-state={indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked"}
          disabled={disabled}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            if (indeterminate) {
              onCheckedChange?.(true);
              if (controlled === undefined) setUncontrolled(true);
              return;
            }
            const next = !isChecked;
            if (controlled === undefined) setUncontrolled(next);
            onCheckedChange?.(next);
          }}
          className={cn(
            "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border-2 border-border-strong shadow-pop-sm transition-[background-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:shadow-pop-lg disabled:cursor-not-allowed disabled:opacity-50",
            isChecked || indeterminate
              ? "bg-accent text-[color:var(--k-color-accent-text)]"
              : "bg-surface-alt text-transparent hover:-translate-y-0.5",
            className,
          )}
          {...props}
        >
          {indeterminate ? (
            <span aria-hidden className="h-0.5 w-2 bg-current" />
          ) : (
            <CheckIcon />
          )}
        </button>
        {name ? (
          <input
            type="hidden"
            name={name}
            value={formValue(value)}
            disabled={!isChecked || disabled}
          />
        ) : null}
      </>
    );
  },
);
export const Checkbox = /* @__PURE__ */ Object.assign(CheckboxImpl, { displayName: "Checkbox" });

