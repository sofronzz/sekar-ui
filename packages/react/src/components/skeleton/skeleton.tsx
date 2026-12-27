import * as React from "react";
import { cn } from "../../lib/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Pulsing loading placeholder using the secondary panel color. */
const SkeletonImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="skeleton"
      className={cn(
        "motion-safe:animate-pulse motion-reduce:animate-none rounded-md border-2 border-border bg-surface-alt shadow-pop-sm",
        className,
      )}
      {...props}
    />
  ),
);
export const Skeleton = /* @__PURE__ */ Object.assign(SkeletonImpl, { displayName: "Skeleton" });

