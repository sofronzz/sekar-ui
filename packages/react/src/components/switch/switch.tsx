"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "type"> {
  /** Controlled value. */
  checked?: boolean;
  /** Initial value when uncontrolled. */
  defaultChecked?: boolean;
  /** Callback when the state changes. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Form field name. When provided, a hidden input submits the value while on
   * (using `value`, default `"on"`).
   */
  name?: string;
  /** Submitted value when on. Default `"on"`. */
  value?: string;
  /** Marks the switch as required for form validation. */
  required?: boolean;
}

/**
 * Sekar on/off switch (v2 · chunky pixel switch).
 *
 * 54×28px, 2px border, 18px thumb. When active it uses violet + glow.
 * Keyboard accessible because it uses `<button role="switch">`.
 */
const SwitchImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      className,
      checked: controlled,
      defaultChecked = false,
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
          role="switch"
          data-slot="switch"
          aria-checked={isChecked}
          aria-required={required || undefined}
          data-state={isChecked ? "on" : "off"}
          disabled={disabled}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            const next = !isChecked;
            if (controlled === undefined) setUncontrolled(next);
            onCheckedChange?.(next);
          }}
          className={cn(
            "relative inline-flex h-7 w-[54px] shrink-0 items-center rounded-full border-2 border-border-strong p-[3px] shadow-pop-sm transition-[background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:shadow-pop-lg disabled:cursor-not-allowed disabled:opacity-50",
            isChecked ? "bg-accent" : "bg-surface-alt",
            className,
          )}
          {...props}
        >
          <span
            aria-hidden
            className={cn(
              "pointer-events-none block h-[18px] w-[18px] rounded-full transition-transform duration-150",
              isChecked ? "translate-x-[26px]" : "translate-x-0",
            )}
            style={{ backgroundColor: "var(--k-color-switch-thumb)", borderColor: "var(--k-color-border-strong)", borderWidth: 2 }}
          />
        </button>
        {name ? (
          <input
            type="hidden"
            name={name}
            value={value === undefined ? "on" : String(value)}
            disabled={!isChecked || disabled}
          />
        ) : null}
      </>
    );
  },
);
export const Switch = /* @__PURE__ */ Object.assign(SwitchImpl, { displayName: "Switch" });

