import * as React from "react";
import { cn } from "../../lib/cn";

export type ContentStateKind = "loading" | "empty" | "error";

export interface ContentStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Kind of state to display. */
  state: ContentStateKind;
  /** Main title. */
  title: string;
  /** Additional description. */
  description?: string;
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
export const ContentState = React.forwardRef<HTMLDivElement, ContentStateProps>(
  ({ className, state, title, description, action, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="content-state"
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
          state === "loading" && "animate-pulse",
        )}
      >
        {GLYPH[state]}
      </span>
      <p className="font-display text-sm font-bold text-content">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-content-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  ),
);
ContentState.displayName = "ContentState";
