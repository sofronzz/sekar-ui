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
  children,
}: {
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border-2 border-border-strong bg-surface px-2 py-1 font-display text-[11px] font-semibold text-content shadow-pop-sm"
      style={style}
    >
      {children}
    </div>
  );
}

/** X-axis labels below the chart, using the theme style. */
function AxisLabels({ labels }: { labels: string[] }) {
  return (
    <div className="mt-2 flex w-full items-center justify-between gap-2">
      {labels.map((label, i) => (
        <span
          key={`${label}-${i}`}
          className="truncate font-display text-[10px] font-semibold uppercase tracking-wider text-content-muted"
        >
          {label}
        </span>
      ))}
    </div>
  );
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
function summarize(points: ChartPoint[]): string {
  return points.map((point) => `${point.label}: ${point.value}`).join(", ");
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
}

/** SVG-based area chart: line + gradient fill, with a tooltip on hover. */
export function AreaChart({
  data,
  height = 180,
  color = CHART_PALETTE[0],
  className,
  showDots = true,
  ariaLabel,
}: AreaChartProps) {
  const intl = useSekarLocale();
  const gradientId = React.useId();
  const [hover, setHover] = React.useState<number | null>(null);
  const width = 640;
  const pad = 8;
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

  const hoverPoint = hover !== null ? points[hover] : undefined;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (data.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    setHover(Math.round(ratio * (data.length - 1)));
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        className="relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={ariaLabel ?? `${intl.messages.chart.area}: ${summarize(data)}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const next = nextChartIndex(event, hover, data.length);
          if (next === hover) return;
          event.preventDefault();
          setHover(next);
        }}
      >
        <span className="sr-only" aria-live="polite">
          {hover !== null && data[hover] ? `${data[hover]!.label}: ${data[hover]!.value}` : ""}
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
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[width,height] duration-150"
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
              style={{
                left: `${(hoverPoint[0] / width) * 100}%`,
                top: `${(hoverPoint[1] / height) * 100}%`,
              }}
            >
              <span className="text-content-muted">{data[hover]?.label}</span>{" "}
              <span>{data[hover]?.value}</span>
            </ChartTooltip>
          </>
        ) : null}
      </div>
      <Baseline />
      <AxisLabels labels={data.map((d) => d.label)} />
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
}

/** Multi-series line chart with a combined tooltip on hover. */
export function LineChart({
  series,
  height = 200,
  className,
  showDots = true,
  ariaLabel,
}: LineChartProps) {
  const intl = useSekarLocale();
  const [hover, setHover] = React.useState<number | null>(null);
  const width = 640;
  const pad = 8;
  const all = series.flatMap((s) => s.data.map((d) => d.value));
  const { min, range } = domain(all);
  const count = Math.max(...series.map((s) => s.data.length), 1);
  const step = count > 1 ? (width - pad * 2) / (count - 1) : 0;

  React.useEffect(() => {
    if (hover !== null && hover >= count) setHover(null);
  }, [count, hover]);

  const toPoints = (data: ChartPoint[]) =>
    data.map((d, i) => {
      const x = pad + i * step;
      const y = pad + (height - pad * 2) * (1 - (d.value - min) / range);
      return [x, y] as const;
    });

  const labels = series[0]?.data.map((d) => d.label) ?? [];
  const guideX = hover !== null ? pad + hover * step : 0;
  const summary =
    ariaLabel ??
    `${intl.messages.chart.line}: ${series
      .map((s) => `${s.name}: ${summarize(s.data)}`)
      .join("; ")}`;

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    setHover(Math.round(ratio * (count - 1)));
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        className="relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={summary}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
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
            ? `${labels[hover]}: ${series
                .map((s) => `${s.name} ${s.data[hover]?.value ?? ""}`)
                .join(", ")}`
            : ""}
        </span>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          {series.map((s, idx) => {
            const color = s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
            const points = toPoints(s.data);
            const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
            return (
              <g key={s.name}>
                <path
                  d={line}
                  fill="none"
                  stroke={color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>

        {/* Titik HTML: tetap bulat walau SVG di-stretch. */}
        {showDots &&
          series.flatMap((s, idx) => {
            const color = s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
            return toPoints(s.data).map((p, i) => (
              <span
                key={`${s.name}-${i}`}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[width,height] duration-150"
                style={{
                  left: `${(p[0] / width) * 100}%`,
                  top: `${(p[1] / height) * 100}%`,
                  width: hover === i ? 14 : 9,
                  height: hover === i ? 14 : 9,
                  backgroundColor: color,
                  borderColor: "var(--k-color-surface)",
                }}
              />
            ));
          })}

        {hover !== null ? (
          <>
            <div
              className="pointer-events-none absolute bottom-0 top-0 border-l-2 border-dashed border-border-strong"
              style={{ left: `${(guideX / width) * 100}%` }}
            />
            <ChartTooltip style={{ left: `${(guideX / width) * 100}%`, top: "0%" }}>
              <span className="text-content-muted">{labels[hover]}</span>
              <span className="ml-2 flex flex-col gap-0.5">
                {series.map((s, idx) => (
                  <span key={s.name} className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2 w-2 rounded-sm border border-border-strong"
                      style={{
                        backgroundColor: s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length],
                      }}
                    />
                    {s.name}: {s.data[hover]?.value}
                  </span>
                ))}
              </span>
            </ChartTooltip>
          </>
        ) : null}
      </div>
      <Baseline />
      <AxisLabels labels={labels} />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {series.map((s, idx) => (
          <span
            key={s.name}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-content-muted"
          >
            <span
              className="inline-block h-2.5 w-2.5 border-2 border-border-strong"
              style={{ backgroundColor: s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length] }}
            />
            {s.name}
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
}

/** Chart batang vertikal: border ink + shadow pop, membesar saat hover. */
export function BarChart({
  data,
  height = 180,
  color = CHART_PALETTE[0],
  className,
  showValues = false,
  ariaLabel,
}: BarChartProps) {
  const intl = useSekarLocale();
  const [hover, setHover] = React.useState<number | null>(null);
  let max = 1;
  for (const d of data) if (d.value > max) max = d.value;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  return (
    <div className={cn("w-full", className)}>
      <div
        className="flex items-end gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={ariaLabel ?? `${intl.messages.chart.bar}: ${summarize(data)}`}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const next = nextChartIndex(event, hover, data.length);
          if (next === hover) return;
          event.preventDefault();
          setHover(next);
        }}
      >
        <span className="sr-only" aria-live="polite">
          {hover !== null && data[hover] ? `${data[hover]!.label}: ${data[hover]!.value}` : ""}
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
                  {d.value}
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
                <ChartTooltip style={{ left: "50%", top: "0%" }}>
                  <span className="text-content-muted">{d.label}</span>{" "}
                  <span>{d.value}</span>
                </ChartTooltip>
              ) : null}
            </div>
          );
        })}
      </div>
      <Baseline />
      <AxisLabels labels={data.map((d) => d.label)} />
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
  const [hover, setHover] = React.useState<number | null>(null);
  let max = 1;
  for (const d of data) if (d.value > max) max = d.value;

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
        className,
      )}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel ?? `${intl.messages.chart.horizontalBar}: ${summarize(data)}`}
      onBlur={() => setHover(null)}
      onKeyDown={(event) => {
        const next = nextChartIndex(event, hover, data.length);
        if (next === hover) return;
        event.preventDefault();
        setHover(next);
      }}
    >
      <span className="sr-only" aria-live="polite">
        {hover !== null && data[hover] ? `${data[hover]!.label}: ${data[hover]!.value}` : ""}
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
              {d.value}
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
}

/** Stacked bar chart with a detail tooltip on hover. */
export function StackedBarChart({
  data,
  height = 180,
  className,
  ariaLabel,
}: StackedBarChartProps) {
  const intl = useSekarLocale();
  const [hover, setHover] = React.useState<number | null>(null);
  const totals = data.map((d) => d.segments.reduce((sum, s) => sum + s.value, 0));
  let max = 1;
  for (const total of totals) if (total > max) max = total;
  const names = Array.from(new Set(data.flatMap((d) => d.segments.map((s) => s.name))));

  React.useEffect(() => {
    if (hover !== null && hover >= data.length) setHover(null);
  }, [data.length, hover]);

  const summary =
    ariaLabel ??
    `${intl.messages.chart.stackedBar}: ${data
      .map(
        (d) =>
          `${d.label}: ${d.segments.map((s) => `${s.name} ${s.value}`).join(", ")}`,
      )
      .join("; ")}`;

  return (
    <div className={cn("w-full", className)}>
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
                .map((s) => `${s.name} ${s.value}`)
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
                <ChartTooltip style={{ left: "50%", top: "0%" }}>
                  <span className="text-content-muted">{d.label}</span>
                  <span className="ml-2 inline-flex flex-col gap-0.5 align-top">
                    {d.segments.map((s) => (
                      <span key={s.name}>
                        {s.name}: {s.value}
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
      <AxisLabels labels={data.map((d) => d.label)} />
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
  const resolvedCenterLabel = centerLabel ?? intl.messages.chart.total;
  const [hover, setHover] = React.useState<number | null>(null);
  const palette = colors ?? CHART_PALETTE;
  const sum = data.reduce((acc, d) => acc + d.value, 0);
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
      className={cn(
        "flex flex-wrap items-center gap-5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
        className,
      )}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel ?? `${intl.messages.chart.donut}: ${summarize(data)}`}
      onBlur={() => setHover(null)}
      onKeyDown={(event) => {
        const next = nextChartIndex(event, hover, data.length);
        if (next === hover) return;
        event.preventDefault();
        setHover(next);
      }}
    >
      <span className="sr-only" aria-live="polite">
        {active ? `${active.label}: ${active.value}` : ""}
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
            {active ? active.value : formatTotal(sum, locale ?? intl.locale)}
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
                {Math.round((d.value / total) * 100)}%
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
  const gradientId = React.useId();
  const width = 160;
  const pad = 3;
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

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("block w-full", className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel ?? `${intl.messages.chart.sparkline}: ${summarize(data)}`}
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
