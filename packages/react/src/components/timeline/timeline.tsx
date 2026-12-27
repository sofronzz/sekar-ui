import * as React from "react";
import { cn } from "../../lib/cn";

export type TimelineTone = "default" | "success" | "warning" | "danger";

const DOT_TONE: Record<TimelineTone, string> = {
  default: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

export interface TimelineProps extends React.OlHTMLAttributes<HTMLOListElement> {}

/** Vertical history list with connector lines between items. */
const TimelineImpl = /* @__PURE__ */ React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ className, ...props }, ref) => (
    <ol
      ref={ref}
      data-slot="timeline"
      className={cn(
        "flex flex-col [&>li:last-child_.k-timeline-line]:hidden",
        className,
      )}
      {...props}
    />
  ),
);
export const Timeline = /* @__PURE__ */ Object.assign(TimelineImpl, { displayName: "Timeline" });


export interface TimelineItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** Event title. */
  title: React.ReactNode;
  /** Optional description. */
  description?: React.ReactNode;
  /** Time / timestamp to the right of the title. */
  time?: React.ReactNode;
  /** Dot color. */
  tone?: TimelineTone;
}

/** One event on the Timeline. */
const TimelineItemImpl = /* @__PURE__ */ React.forwardRef<HTMLLIElement, TimelineItemProps>(
  ({ className, title, description, time, tone = "default", ...props }, ref) => (
    <li
      ref={ref}
      data-slot="timeline-item"
      className={cn("relative flex gap-3 pb-4 last:pb-0", className)}
      {...props}
    >
      {/* Line running from below the dot to the next item (including padding). */}
      <span
        aria-hidden
        className="k-timeline-line absolute left-[5px] top-4 -bottom-1 w-0.5 bg-border"
      />
      <span
        aria-hidden
        className={cn(
          "relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-border-strong shadow-pop-sm",
          DOT_TONE[tone],
        )}
      />
      <div className="min-w-0 flex-1 pb-0.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
          <p className="font-display text-sm font-semibold text-content">{title}</p>
          {time ? <span className="text-xs text-content-muted">{time}</span> : null}
        </div>
        {description ? (
          <p className="mt-0.5 text-sm text-content-muted">{description}</p>
        ) : null}
      </div>
    </li>
  ),
);
export const TimelineItem = /* @__PURE__ */ Object.assign(TimelineItemImpl, { displayName: "TimelineItem" });

