import * as React from "react";
import { cn } from "../../lib/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

/**
 * Sekar text input (v2).
 *
 * Opaque panel (`k-panel-alt`) + 2px border, 8px radius, violet focus glow.
 */
const InputImpl = /* @__PURE__ */ React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        "k-panel-alt flex h-10 w-full rounded-md px-3 py-2 font-display text-sm text-content transition-[box-shadow,border-color] duration-150 placeholder:text-content-muted focus-visible:border-accent-strong focus-visible:shadow-pop-lg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
export const Input = /* @__PURE__ */ Object.assign(InputImpl, { displayName: "Input" });

