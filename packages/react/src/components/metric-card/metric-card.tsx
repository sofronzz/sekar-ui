import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";
import { Badge } from "../badge/badge";

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Metric label (e.g. "Total Revenue"). */
  label: string;
  /** Main value, already formatted (e.g. "$125,400,000"). */
  value: string;
  /** Change text (e.g. "12.5%"). */
  trend?: string;
  /** Trend direction; determines the pill color. */
  trendDirection?: "up" | "down";
  /** Icon in the top-left corner. */
  icon?: React.ReactNode;
  /** Small sparkline/chart slot in the bottom-right corner. */
  sparkline?: React.ReactNode;
}

/**
 * HUD-style metric card (v2).
 *
 * The value uses the metric font (Fredoka) to read like a large display,
 * with small uppercase labels and a trend pill colored by direction.
 */
const MetricCardImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, MetricCardProps>(
  (
    { className, label, value, trend, trendDirection = "up", icon, sparkline, ...props },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    return (
    <div
      ref={ref}
      data-slot="metric-card"
      className={cn("k-panel rounded-lg p-4", className)}
      {...props}
    >
      <div className="flex items-center gap-3">
        {icon ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border-2 border-border bg-surface-alt text-accent-strong">
            {icon}
          </span>
        ) : null}
        <span className="text-[11px] font-semibold uppercase tracking-wider text-content-muted">
          {label}
        </span>
      </div>

      <p className="k-metric mt-3 text-content">{value}</p>

      <div className="mt-3 flex items-end justify-between gap-2">
        {trend ? (
          <Badge
            variant={trendDirection === "up" ? "success" : "danger"}
            size="sm"
            className="gap-1"
          >
            <span aria-hidden>{trendDirection === "up" ? "▲" : "▼"}</span>
            <span className="sr-only">
              {trendDirection === "up" ? messages.metricCard.up : messages.metricCard.down}:{" "}
            </span>
            {trend}
          </Badge>
        ) : (
          <span />
        )}
        {sparkline ? <span className="h-8 w-20 shrink-0">{sparkline}</span> : null}
      </div>
    </div>
    );
  },
);
export const MetricCard = /* @__PURE__ */ Object.assign(MetricCardImpl, { displayName: "MetricCard" });

