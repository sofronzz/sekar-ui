import * as React from "react";
import { cn } from "../../lib/cn";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current value. */
  value: number;
  /** Maximum value. Defaults to 100. */
  max?: number;
  /** Show the percentage label on the right. */
  showValue?: boolean;
}

/**
 * HUD-style progress bar: dark track, violet fill with a subtle glow.
 *
 * The value is clamped to the 0..max range so it never overflows. ARIA
 * attributes (`aria-label`, `aria-labelledby`, `aria-describedby`, etc.) are
 * forwarded to the `role="progressbar"` element.
 */
const ProgressImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, max = 100, showValue = false, ...props }, ref) => {
    const safeMax = max <= 0 ? 100 : max;
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const percent = Math.round((clamped / safeMax) * 100);
    const {
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-valuetext": ariaValueText,
      ...wrapperProps
    } = props;

    return (
      <div ref={ref} data-slot="progress" className={cn("w-full", className)} {...wrapperProps}>
        <div className="flex items-center gap-3">
          <div
            role="progressbar"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={safeMax}
            aria-valuetext={ariaValueText ?? `${percent}%`}
            className="h-2 flex-1 overflow-hidden rounded-full border-2 border-border bg-surface-alt shadow-pop-sm"
          >
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${percent}%` }}
            />
          </div>
          {showValue ? (
            <span className="k-tabular text-[11px] font-semibold text-content-muted">{percent}%</span>
          ) : null}
        </div>
      </div>
    );
  },
);
export const Progress = /* @__PURE__ */ Object.assign(ProgressImpl, { displayName: "Progress" });

