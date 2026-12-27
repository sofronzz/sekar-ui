import * as React from "react";
import { cn } from "../../lib/cn";

export type ContentStateKind = "loading" | "empty" | "error";

export interface ContentStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Kind of state to display. */
  state: ContentStateKind;
  /** Main title (text or rich node). */
  title: React.ReactNode;
  /** Additional description (text or rich node). */
  description?: React.ReactNode;
  /** Action slot (e.g. a retry button). */
  action?: React.ReactNode;
}

const GLYPH: Record<ContentStateKind, string> = {
  loading: "◴",
  empty: "▢",
  error: "✕",
};

const TONE: Record<ContentStateKind, string> = {
  loading: "text-accent-strong",
  empty: "text-content-muted",
  error: "text-danger",
};

/**
 * Content state (loading/empty/error) for an area that has no data yet.
 *
 * Renders a panel with a large glyph, a title, a description, and an action slot.
 */
const ContentStateImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ContentStateProps>(
  (
    {
      className,
      state,
      title,
      description,
      action,
      role,
      "aria-live": ariaLive,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      data-slot="content-state"
      role={role ?? (state === "loading" ? "status" : undefined)}
      aria-live={ariaLive ?? (state === "loading" ? "polite" : undefined)}
      className={cn(
        "k-panel flex flex-col items-center justify-center gap-2 rounded-lg px-6 py-8 text-center",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "text-3xl leading-none",
          TONE[state],
          state === "loading" && "motion-safe:animate-pulse motion-reduce:animate-none",
        )}
      >
        {GLYPH[state]}
      </span>
      <div className="font-display text-sm font-bold text-content">{title}</div>
      {description ? (
        <div className="max-w-sm text-sm text-content-muted">{description}</div>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  ),
);
export const ContentState = /* @__PURE__ */ Object.assign(ContentStateImpl, { displayName: "ContentState" });

