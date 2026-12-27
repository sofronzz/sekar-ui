import * as React from "react";
import { cn } from "../../lib/cn";

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {}

/** Sekar form label — small text, wide tracking, muted color. */
const LabelImpl = /* @__PURE__ */ React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      data-slot="label"
      className={cn(
        "font-display text-[11px] font-semibold uppercase tracking-wider text-content-muted",
        className,
      )}
      {...props}
    />
  ),
);
export const Label = /* @__PURE__ */ Object.assign(LabelImpl, { displayName: "Label" });

