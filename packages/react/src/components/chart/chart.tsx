"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/** Chart series color palette (follows theme tokens). */
export const CHART_PALETTE = [
  "var(--k-color-accent)",
  "var(--k-color-gold)",
  "var(--k-color-success)",
  "var(--k-color-danger)",
  "var(--k-color-info)",
  "var(--k-color-lav)",
];

/** A single data point: label + value. */
export interface ChartPoint {
  label: string;
  value: number;
}

/** One series for LineChart. */
export interface ChartSeries {
  name: string;
  data: ChartPoint[];
  color?: string;
}

/** Shared tooltip for all charts. */
function ChartTooltip({
  style,
  below = false,
  children,
}: {
  style?: React.CSSProperties;
  /** Render below the anchor point instead of above (avoids top-edge clipping). */
  below?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-border-strong bg-surface px-2 py-1 font-display text-[11px] font-semibold text-content shadow-pop-sm",
        below ? "translate-y-2" : "-translate-y-full",
      )}
      style={style}
    >
      {children}
    </div>
  );
}

/**
 * X-axis labels below the chart. When there are more labels than
 * `maxLabels`, intermediate labels are thinned out to avoid overlap.
 */
function AxisLabels({
  labels,
  maxLabels = 8,
}: {
  labels: string[];
  maxLabels?: number;
}) {
  if (labels.length === 0) return null;
  const step = labels.length > maxLabels ? Math.ceil(labels.length / maxLabels) : 1;
  return (
    <div className="mt-2 flex w-full items-center justify-between gap-2">
      {labels.map((label, i) => {
        const show =
          step === 1 || i === 0 || i === labels.length - 1 || i % step === 0;
        return (
          <span
            key={`${label}-${i}`}
            aria-hidden={show ? undefined : true}
            className="min-w-0 flex-1 truncate text-center font-display text-[10px] font-semibold uppercase tracking-wider text-content-muted"
          >
            {show ? label : ""}
          </span>
        );
      })}
    </div>
  );
}

/** Clamp a tooltip anchor percentage away from the container edges. */
function clampTooltipPercent(value: number, min = 12, max = 88): number {
  return Math.min(max, Math.max(min, value));
}

/** Ink-colored baseline. */
function Baseline() {
  return <div className="mt-1 border-t-2 border-border-strong" />;
}

/** Value bounds used to normalize the y-axis. */
function domain(values: number[]): { min: number; max: number; range: number } {
  let max = 1;
  let min = 0;
  for (const value of values) {
    if (value > max) max = value;
    if (value < min) min = value;
  }
  return { min, max, range: max - min || 1 };
}

/** Build a readable text summary of the data for screen readers. */
function summarize(
  points: ChartPoint[],
  formatValue: (value: number) => string = (value) => String(value),
): string {
  return points.map((point) => `${point.label}: ${formatValue(point.value)}`).join(", ");
}

/**
 * Pointer hover index with a cached bounding rect (one layout read per enter,
 * cleared on leave/resize) to avoid `getBoundingClientRect` on every move.
 */
function usePointerHoverIndex(count: number) {
  const [hover, setHover] = React.useState<number | null>(null);
  const rectRef = React.useRef<DOMRect | null>(null);

  React.useEffect(() => {
    if (hover !== null && hover >= count) setHover(null);
  }, [count, hover]);

  React.useEffect(() => {
    const clear = () => {
      rectRef.current = null;
    };
    window.addEventListener("resize", clear);
    return () => window.removeEventListener("resize", clear);
  }, []);

  return {
    hover,
    setHover,
    pointerHandlers: {
      onPointerEnter: (event: React.PointerEvent<HTMLDivElement>) => {
        rectRef.current = event.currentTarget.getBoundingClientRect();
      },
      onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
        if (count === 0) return;
        const rect = rectRef.current ?? event.currentTarget.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
        setHover(count > 1 ? Math.round(ratio * (count - 1)) : 0);
      },
      onPointerLeave: () => {
        rectRef.current = null;
        setHover(null);
      },
    },
  };
}

/** Detect whether reduced motion is requested (safe on the server). */
function shouldReduceMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Handle arrow/Home/End navigation for an interactive chart index. */
function nextChartIndex(event: React.KeyboardEvent, current: number | null, length: number): number | null {
  if (length === 0) return current;
  switch (event.key) {
    case "ArrowRight":
    case "ArrowDown":
      return current === null ? 0 : Math.min(current + 1, length - 1);
    case "ArrowLeft":
    case "ArrowUp":
      return current === null ? length - 1 : Math.max(current - 1, 0);
    case "Home":
      return 0;
    case "End":
      return length - 1;
    case "Escape":
      return null;
    default:
      return current;
  }
}

/* ============================ AreaChart ============================ */

export interface AreaChartProps {
  data: ChartPoint[];
  height?: number;
  color?: string;
  className?: string;
  showDots?: boolean;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
  /** Maximum number of X-axis labels before thinning. Default 8. */
  maxAxisLabels?: number;
}

/** SVG-based area chart: line + gradient fill, with a tooltip on hover. */
export function AreaChart({
  data,
  height = 180,
  color = CHART_PALETTE[0],
  className,
  showDots = true,
  ariaLabel,
  maxAxisLabels = 8,
}: AreaChartProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const gradientId = React.useId();
  const { hover, setHover, pointerHandlers } = usePointerHoverIndex(data.length);
  const width = 640;
  const pad = 8;

  const geometry = React.useMemo(() => {
    const { min, range } = domain(data.map((d) => d.value));
    const step = data.length > 1 ? (width - pad * 2) / (data.length - 1) : 0;
    const points = data.map((d, i) => {
      const x = pad + i * step;
      const y = pad + (height - pad * 2) * (1 - (d.value - min) / range);
      return [x, y] as const;
    });
    const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
    const first = points[0];
    const last = points[points.length - 1];
    const area =
      first && last ? `${line} L${last[0]},${height - pad} L${first[0]},${height - pad} Z` : "";
    return { points, line, area };
  }, [data, height, width, pad]);
  const { points, line, area } = geometry;

  const hoverPoint = hover !== null ? points[hover] : undefined;

  return (
    <div data-slot="area-chart" className={cn("w-full", className)}>
      <div
        className="relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={ariaLabel ?? `${intl.messages.chart.area}: ${summarize(data, formatValue)}`}
        {...pointerHandlers}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const next = nextChartIndex(event, hover, data.length);
          if (next === hover) return;
          event.preventDefault();
          setHover(next);
        }}
      >
        <span className="sr-only" aria-live="polite">
          {hover !== null && data[hover]
            ? `${data[hover]!.label}: ${formatValue(data[hover]!.value)}`
            : ""}
        </span>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradientId})`} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Titik digambar sebagai elemen HTML agar tetap bulat (SVG di-stretch). */}
        {showDots &&
          points.map((p, i) => (
            <span
              key={i}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[width,height] duration-150 motion-reduce:transition-none"
              style={{
                left: `${(p[0] / width) * 100}%`,
                top: `${(p[1] / height) * 100}%`,
                width: hover === i ? 14 : 9,
                height: hover === i ? 14 : 9,
                backgroundColor: color,
                borderColor: "var(--k-color-surface)",
              }}
            />
          ))}

        {hoverPoint && hover !== null ? (
          <>
            <div
              className="pointer-events-none absolute bottom-0 top-0 border-l-2 border-dashed border-border-strong"
              style={{ left: `${(hoverPoint[0] / width) * 100}%` }}
            />
            <ChartTooltip
              below={hoverPoint[1] / height < 0.25}
              style={{
                left: `${clampTooltipPercent((hoverPoint[0] / width) * 100)}%`,
                top: `${(hoverPoint[1] / height) * 100}%`,
              }}
            >
              <span className="text-content-muted">{data[hover]?.label}</span>{" "}
              <span>{formatValue(data[hover]?.value ?? 0)}</span>
            </ChartTooltip>
          </>
        ) : null}
      </div>
      <Baseline />
      <AxisLabels labels={data.map((d) => d.label)} maxLabels={maxAxisLabels} />
    </div>
  );
}

/* ============================ LineChart ============================ */

export interface LineChartProps {
  series: ChartSeries[];
  height?: number;
  className?: string;
  showDots?: boolean;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
  /** Maximum number of X-axis labels before thinning. Default 8. */
  maxAxisLabels?: number;
}

/** Multi-series line chart with a combined tooltip on hover. */
export function LineChart({
  series,
  height = 200,
  className,
  showDots = true,
  ariaLabel,
  maxAxisLabels = 8,
}: LineChartProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const width = 640;
  const pad = 8;

  const geometry = React.useMemo(() => {
    const all = series.flatMap((s) => s.data.map((d) => d.value));
    const { min, range } = domain(all);
    let count = 1;
    for (const s of series) {
      if (s.data.length > count) count = s.data.length;
    }
    const step = count > 1 ? (width - pad * 2) / (count - 1) : 0;
    const seriesGeometry = series.map((s, idx) => {
      const color = s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
      const points = s.data.map((d, i) => {
        const x = pad + i * step;
        const y = pad + (height - pad * 2) * (1 - (d.value - min) / range);
        return [x, y] as const;
      });
      const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
      return { name: s.name, color, data: s.data, points, line };
    });
    return { count, step, seriesGeometry };
  }, [series, height, width, pad]);
  const { count, step, seriesGeometry } = geometry;
  const { hover, setHover, pointerHandlers } = usePointerHoverIndex(count);

  const labels = series[0]?.data.map((d) => d.label) ?? [];
  const guideX = hover !== null ? pad + hover * step : 0;
  const summary =
    ariaLabel ??
    `${intl.messages.chart.line}: ${series
      .map((s) => `${s.name}: ${summarize(s.data, formatValue)}`)
      .join("; ")}`;

  return (
    <div data-slot="line-chart" className={cn("w-full", className)}>
      <div
        className="relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={summary}
        {...pointerHandlers}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const next = nextChartIndex(event, hover, count);
          if (next === hover) return;
          event.preventDefault();
          setHover(next);
        }}
      >
        <span className="sr-only" aria-live="polite">
          {hover !== null && labels[hover]
            ? `${labels[hover]}: ${seriesGeometry
                .map((g) => `${g.name} ${formatValue(g.data[hover]?.value ?? 0)}`)
                .join(", ")}`
            : ""}
        </span>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          {seriesGeometry.map((g) => (
            <g key={g.name}>
              <path
                d={g.line}
                fill="none"
                stroke={g.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>

        {/* Titik HTML: tetap bulat walau SVG di-stretch. */}
        {showDots &&
          seriesGeometry.flatMap((g) =>
            g.points.map((p, i) => (
              <span
                key={`${g.name}-${i}`}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[width,height] duration-150 motion-reduce:transition-none"
                style={{
                  left: `${(p[0] / width) * 100}%`,
                  top: `${(p[1] / height) * 100}%`,
                  width: hover === i ? 14 : 9,
                  height: hover === i ? 14 : 9,
                  backgroundColor: g.color,
                  borderColor: "var(--k-color-surface)",
                }}
              />
            )),
          )}

        {hover !== null ? (
          <>
            <div
              className="pointer-events-none absolute bottom-0 top-0 border-l-2 border-dashed border-border-strong"
              style={{ left: `${(guideX / width) * 100}%` }}
            />
            <ChartTooltip
              below
              style={{
                left: `${clampTooltipPercent((guideX / width) * 100)}%`,
                top: "0%",
              }}
            >
              <span className="text-content-muted">{labels[hover]}</span>
              <span className="ml-2 flex flex-col gap-0.5">
                {seriesGeometry.map((g) => (
                  <span key={g.name} className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2 w-2 rounded-sm border border-border-strong"
                      style={{ backgroundColor: g.color }}
                    />
                    {g.name}: {formatValue(g.data[hover]?.value ?? 0)}
                  </span>
                ))}
              </span>
            </ChartTooltip>
          </>
        ) : null}
      </div>
      <Baseline />
      <AxisLabels labels={labels} maxLabels={maxAxisLabels} />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {seriesGeometry.map((g) => (
          <span
            key={g.name}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-content-muted"
          >
            <span
              className="inline-block h-2.5 w-2.5 border-2 border-border-strong"
              style={{ backgroundColor: g.color }}
            />
            {g.name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ============================ BarChart ============================ */

export interface BarChartProps {
  data: ChartPoint[];
  height?: number;
  color?: string;
  className?: string;
  showValues?: boolean;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
  /** Maximum number of X-axis labels before thinning. Default 8. */
  maxAxisLabels?: number;
}

/** Chart batang vertikal: border ink + shadow pop, membesar saat hover. */
export function BarChart({
  data,
  height = 180,
  color = CHART_PALETTE[0],
  className,
  showValues = false,
  ariaLabel,
  maxAxisLabels = 8,
}: BarChartProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const [hover, setHover] = React.useState<number | null>(null);
  let max = 1;
  for (const d of data) if (d.value > max) max = d.value;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  return (
    <div data-slot="bar-chart" className={cn("w-full", className)}>
      <div
        className="flex items-end gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={ariaLabel ?? `${intl.messages.chart.bar}: ${summarize(data, formatValue)}`}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const next = nextChartIndex(event, hover, data.length);
          if (next === hover) return;
          event.preventDefault();
          setHover(next);
        }}
      >
        <span className="sr-only" aria-live="polite">
          {hover !== null && data[hover]
            ? `${data[hover]!.label}: ${formatValue(data[hover]!.value)}`
            : ""}
        </span>
        {data.map((d, i) => {
          const pct = Math.max((d.value / max) * 100, 4);
          return (
            <div
              key={i}
              className="relative flex h-full flex-1 flex-col items-center justify-end gap-2"
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover((current) => (current === i ? null : current))}
            >
              {showValues && hover !== i ? (
                <span className="font-display text-[10px] font-semibold text-content-muted">
                  {formatValue(d.value)}
                </span>
              ) : null}
              <div
                className={cn(
                  "w-full rounded-md border-2 border-border-strong transition-[height,transform,box-shadow] duration-150",
                  hover === i
                    ? "-translate-y-0.5 shadow-pop-md"
                    : "shadow-pop-sm",
                )}
                style={{
                  height: `${pct}%`,
                  backgroundColor: color,
                  opacity: hover === null || hover === i ? 1 : 0.55,
                }}
              />
              {hover === i ? (
                <ChartTooltip below style={{ left: "50%", top: "0%" }}>
                  <span className="text-content-muted">{d.label}</span>{" "}
                  <span>{formatValue(d.value)}</span>
                </ChartTooltip>
              ) : null}
            </div>
          );
        })}
      </div>
      <Baseline />
      <AxisLabels labels={data.map((d) => d.label)} maxLabels={maxAxisLabels} />
    </div>
  );
}

/* ============================ HorizontalBarChart ============================ */

export interface HorizontalBarChartProps {
  data: ChartPoint[];
  color?: string;
  className?: string;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
}

/** Horizontal bar chart with hover highlight. */
export function HorizontalBarChart({
  data,
  color = CHART_PALETTE[0],
  className,
  ariaLabel,
}: HorizontalBarChartProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const [hover, setHover] = React.useState<number | null>(null);
  let max = 1;
  for (const d of data) if (d.value > max) max = d.value;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  return (
    <div
      data-slot="horizontal-bar-chart"
      className={cn(
        "flex w-full flex-col gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
        className,
      )}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel ?? `${intl.messages.chart.horizontalBar}: ${summarize(data, formatValue)}`}
      onBlur={() => setHover(null)}
      onKeyDown={(event) => {
        const next = nextChartIndex(event, hover, data.length);
        if (next === hover) return;
        event.preventDefault();
        setHover(next);
      }}
    >
      <span className="sr-only" aria-live="polite">
        {hover !== null && data[hover]
          ? `${data[hover]!.label}: ${formatValue(data[hover]!.value)}`
          : ""}
      </span>
      {data.map((d, i) => {
        const pct = Math.max((d.value / max) * 100, 4);
        const active = hover === i;
        return (
          <div
            key={i}
            className="flex items-center gap-3"
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover((current) => (current === i ? null : current))}
          >
            <span
              className={cn(
                "w-20 shrink-0 truncate font-display text-[11px] font-semibold transition-colors",
                active ? "text-content" : "text-content-muted",
              )}
            >
              {d.label}
            </span>
            <div className="relative h-6 flex-1 overflow-hidden rounded-md border-2 border-border-strong bg-surface-alt">
              <div
                className="h-full rounded-sm border-r-2 border-border-strong transition-[width,opacity] duration-150"
                style={{
                  width: `${pct}%`,
                  backgroundColor: color,
                  opacity: hover === null || active ? 1 : 0.55,
                }}
              />
            </div>
            <span className="w-10 shrink-0 text-right font-display text-xs font-semibold text-content">
              {formatValue(d.value)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ============================ StackedBarChart ============================ */

/** One segment in a stacked bar. */
export interface StackSegment {
  name: string;
  value: number;
  color?: string;
}

/** One bar (label + collection of segments). */
export interface StackDatum {
  label: string;
  segments: StackSegment[];
}

export interface StackedBarChartProps {
  data: StackDatum[];
  height?: number;
  className?: string;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
  /** Maximum number of X-axis labels before thinning. Default 8. */
  maxAxisLabels?: number;
}

/** Stacked bar chart with a detail tooltip on hover. */
export function StackedBarChart({
  data,
  height = 180,
  className,
  ariaLabel,
  maxAxisLabels = 8,
}: StackedBarChartProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const [hover, setHover] = React.useState<number | null>(null);
  const derived = React.useMemo(() => {
    const totals = data.map((d) => d.segments.reduce((sum, s) => sum + s.value, 0));
    let max = 1;
    for (const total of totals) if (total > max) max = total;
    const names = Array.from(new Set(data.flatMap((d) => d.segments.map((s) => s.name))));
    return { totals, max, names };
  }, [data]);
  const { totals, max, names } = derived;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  const summary =
    ariaLabel ??
    `${intl.messages.chart.stackedBar}: ${data
      .map(
        (d) =>
          `${d.label}: ${d.segments
            .map((s) => `${s.name} ${formatValue(s.value)}`)
            .join(", ")}`,
      )
      .join("; ")}`;

  return (
    <div data-slot="stacked-bar-chart" className={cn("w-full", className)}>
      <div
        className="flex items-end gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={summary}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const next = nextChartIndex(event, hover, data.length);
          if (next === hover) return;
          event.preventDefault();
          setHover(next);
        }}
      >
        <span className="sr-only" aria-live="polite">
          {hover !== null && data[hover]
            ? `${data[hover]!.label}: ${data[hover]!.segments
                .map((s) => `${s.name} ${formatValue(s.value)}`)
                .join(", ")}`
            : ""}
        </span>
        {data.map((d, i) => {
          const total = totals[i] ?? 0;
          const active = hover === i;
          return (
            <div
              key={i}
              className="relative flex h-full flex-1 flex-col justify-end"
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover((current) => (current === i ? null : current))}
            >
              <div
                className={cn(
                  "flex w-full flex-col-reverse overflow-hidden rounded-md border-2 border-border-strong transition-[transform,box-shadow,opacity] duration-150",
                  active ? "-translate-y-0.5 shadow-pop-md" : "shadow-pop-sm",
                )}
                style={{
                  height: `${Math.max((total / max) * 100, 4)}%`,
                  opacity: hover === null || active ? 1 : 0.55,
                }}
              >
                {d.segments.map((s) => {
                  const idx = names.indexOf(s.name);
                  return (
                    <div
                      key={s.name}
                      style={{
                        flex: `${s.value} 1 0`,
                        backgroundColor: s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length],
                      }}
                    />
                  );
                })}
              </div>
              {active ? (
                <ChartTooltip below style={{ left: "50%", top: "0%" }}>
                  <span className="text-content-muted">{d.label}</span>
                  <span className="ml-2 inline-flex flex-col gap-0.5 align-top">
                    {d.segments.map((s) => (
                      <span key={s.name}>
                        {s.name}: {formatValue(s.value)}
                      </span>
                    ))}
                  </span>
                </ChartTooltip>
              ) : null}
            </div>
          );
        })}
      </div>
      <Baseline />
      <AxisLabels labels={data.map((d) => d.label)} maxLabels={maxAxisLabels} />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {names.map((name, idx) => (
          <span
            key={name}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-content-muted"
          >
            <span
              className="inline-block h-2.5 w-2.5 border-2 border-border-strong"
              style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
            />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ============================ DonutChart ============================ */

export interface DonutChartProps {
  data: ChartPoint[];
  /** Size of each side (px). */
  size?: number;
  /** Ring thickness (px). */
  thickness?: number;
  colors?: string[];
  className?: string;
  /** Center label (below the total value). */
  centerLabel?: string;
  /** Hide the legend. */
  hideLegend?: boolean;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
  /** BCP-47 locale used to format the total. Default `en-US`. */
  locale?: string;
}

/** Format the total value (no decimals). */
function formatTotal(value: number, locale?: string): string {
  try {
    return new Intl.NumberFormat(locale ?? "en-US").format(value);
  } catch {
    return value.toLocaleString("en-US");
  }
}

/** Donut chart: hovering a segment thickens its ring and swaps the center value. */
export function DonutChart({
  data,
  size = 180,
  thickness = 26,
  colors,
  className,
  centerLabel,
  hideLegend = false,
  ariaLabel,
  locale,
}: DonutChartProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const resolvedCenterLabel = centerLabel ?? intl.messages.chart.total;
  const [hover, setHover] = React.useState<number | null>(null);
  const palette = colors ?? CHART_PALETTE;
  const sum = React.useMemo(() => data.reduce((acc, d) => acc + d.value, 0), [data]);
  const total = sum || 1;
  const radius = 50 - thickness / 2;
  const circumference = 2 * Math.PI * radius;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  let offset = 0;

  const active = hover !== null ? data[hover] : undefined;

  return (
    <div
      data-slot="donut-chart"
      className={cn(
        "flex flex-wrap items-center gap-5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
        className,
      )}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel ?? `${intl.messages.chart.donut}: ${summarize(data, formatValue)}`}
      onBlur={() => setHover(null)}
      onKeyDown={(event) => {
        const next = nextChartIndex(event, hover, data.length);
        if (next === hover) return;
        event.preventDefault();
        setHover(next);
      }}
    >
      <span className="sr-only" aria-live="polite">
        {active ? `${active.label}: ${formatValue(active.value)}` : ""}
      </span>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          aria-hidden
          onPointerLeave={() => setHover(null)}
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--k-color-surface-alt)"
            strokeWidth={thickness}
          />
          {data.map((d, i) => {
            const fraction = d.value / total;
            const dash = fraction * circumference;
            const color = palette[i % palette.length];
            const activeSeg = hover === i;
            const circle = (
              <circle
                key={i}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={activeSeg ? thickness + 8 : thickness}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 50 50)"
                style={{
                  transition: shouldReduceMotion() ? "none" : "stroke-width 120ms, opacity 120ms",
                  opacity: hover === null || activeSeg ? 1 : 0.5,
                }}
                onPointerEnter={() => setHover(i)}
              />
            );
            offset += dash;
            return circle;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="k-metric text-content">
            {active ? formatValue(active.value) : formatTotal(sum, locale ?? intl.locale)}
          </span>
          <span className="max-w-[70%] truncate font-display text-[10px] font-semibold uppercase tracking-wider text-content-muted">
            {active ? active.label : resolvedCenterLabel}
          </span>
        </div>
      </div>

      {!hideLegend ? (
        <ul className="flex flex-1 flex-col gap-2">
          {data.map((d, i) => (
            <li
              key={i}
              className={cn(
                "flex items-center gap-2 rounded-sm px-2 py-1 text-xs transition-colors",
                hover === i ? "bg-surface-alt" : "",
              )}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            >
              <span
                className="inline-block h-3 w-3 shrink-0 rounded-sm border-2 border-border-strong"
                style={{ backgroundColor: palette[i % palette.length] }}
              />
              <span className="truncate font-semibold text-content">{d.label}</span>
              <span className="ml-auto font-display text-[11px] font-semibold text-content-muted">
                {intl.number.formatPercent(d.value / total, { maximumFractionDigits: 0 })}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ============================ Sparkline ============================ */

export interface SparklineProps {
  data: ChartPoint[];
  height?: number;
  color?: string;
  className?: string;
  /** Accessible name / description for the chart. */
  ariaLabel?: string;
}

/** Axis-less mini chart for use inside a metric card. */
export function Sparkline({
  data,
  height = 40,
  color = CHART_PALETTE[0],
  className,
  ariaLabel,
}: SparklineProps) {
  const intl = useSekarLocale();
  const formatValue = intl.number.formatNumber;
  const gradientId = React.useId();
  const width = 160;
  const pad = 3;
  const geometry = React.useMemo(() => {
    const { min, range } = domain(data.map((d) => d.value));
    const step = data.length > 1 ? (width - pad * 2) / (data.length - 1) : 0;
    const points = data.map((d, i) => {
      const x = pad + i * step;
      const y = pad + (height - pad * 2) * (1 - (d.value - min) / range);
      return [x, y] as const;
    });
    const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
    const first = points[0];
    const last = points[points.length - 1];
    const area = first && last ? `${line} L${last[0]},${height - pad} L${first[0]},${height - pad} Z` : "";
    return { points, line, area };
  }, [data, height, width, pad]);
  const { line, area } = geometry;

  return (
    <svg
      data-slot="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("block w-full", className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel ?? `${intl.messages.chart.sparkline}: ${summarize(data, formatValue)}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
