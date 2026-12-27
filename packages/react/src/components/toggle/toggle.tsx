"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

export interface ToggleButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Controlled value. */
  pressed?: boolean;
  /** Initial value when uncontrolled. */
  defaultPressed?: boolean;
  /** Callback when the state changes. */
  onPressedChange?: (pressed: boolean) => void;
}

/**
 * Panel-style on/off toggle button. Supports controlled and uncontrolled modes.
 *
 * Note: this is NOT a switch. For an on/off control matching the Figma
 * `Switch`, use the `Switch` component.
 */
const ToggleButtonImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ToggleButtonProps>(
  (
    { className, pressed: controlled, defaultPressed = false, onPressedChange, onClick, ...props },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultPressed);
    const isPressed = controlled ?? uncontrolled;

    return (
      <button
        ref={ref}
        type="button"
        data-slot="toggle-button"
        aria-pressed={isPressed}
        data-state={isPressed ? "on" : "off"}
        onClick={(event) => {
          onClick?.(event);
          const next = !isPressed;
          if (controlled === undefined) setUncontrolled(next);
          onPressedChange?.(next);
        }}
        className={cn(
          "inline-flex h-9 items-center justify-center rounded-md border-2 px-3.5 font-display text-sm font-semibold leading-none transition-[transform,box-shadow,background-color,border-color] duration-150 focus-visible:outline-none focus-visible:shadow-pop-sm",
          isPressed
            ? "border-border-strong bg-accent-soft text-content shadow-pop-sm"
            : "border-transparent bg-transparent text-content-muted hover:bg-surface-alt",
          className,
        )}
        {...props}
      />
    );
  },
);
export const ToggleButton = /* @__PURE__ */ Object.assign(ToggleButtonImpl, { displayName: "ToggleButton" });


/**
 * @deprecated Use `ToggleButton` (button) or `Switch` (switch).
 * The alias is kept so existing usage does not break immediately.
 */
export const Toggle = ToggleButton;
