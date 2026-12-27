import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Sekar Badge (v2) — a small pill with a colored border.
 *
 * Status variants use a `*-soft` tint + solid border + `*-text` color so
 * contrast stays safe in the dark theme.
 */
export const badgeVariants = /* @__PURE__ */ cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full border-[3px] border-border-strong font-semibold leading-none shadow-pop-md",
  {
    variants: {
      variant: {
        neutral: "border-border-strong bg-surface-alt text-content",
        accent: "border-border-strong bg-accent text-[color:var(--k-color-accent-text)]",
        success: "",
        warning: "",
        danger: "",
        error: "",
        info: "",
        pending: "",
      },
      size: {
        sm: "px-2 py-1 text-[11px]",
        md: "px-2.5 py-1.5 text-xs",
      },
    },
    defaultVariants: { variant: "neutral", size: "md" },
  },
);

/** Badge visual variants. */
export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

/** Map from status variant to token tint/border/text colors. */
const statusStyle: Partial<Record<BadgeVariant, React.CSSProperties>> = {
  success: {
    backgroundColor: "var(--k-color-success-soft)",
    color: "var(--k-color-success-text)",
  },
  warning: {
    backgroundColor: "var(--k-color-warning-soft)",
    color: "var(--k-color-warning-text)",
  },
  pending: {
    backgroundColor: "var(--k-color-warning-soft)",
    color: "var(--k-color-warning-text)",
  },
  info: {
    backgroundColor: "var(--k-color-info-soft)",
    color: "var(--k-color-info-text)",
  },
  error: {
    backgroundColor: "var(--k-color-error-soft)",
    color: "var(--k-color-error-text)",
  },
  danger: {
    backgroundColor: "var(--k-color-danger-soft)",
    color: "var(--k-color-danger-text)",
  },
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

/** Badge with one visual language: 3px ink border, 10px radius, pop shadow. */
const BadgeImpl = /* @__PURE__ */ React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "neutral", size, style, children, ...props }, ref) => {
    const resolvedVariant = variant ?? "neutral";
    return (
      <span
        ref={ref}
        data-slot="badge"
        className={cn(badgeVariants({ variant: resolvedVariant, size }), className)}
        style={{ ...statusStyle[resolvedVariant], ...style }}
        {...props}
      >
        {children}
      </span>
    );
  },
);
export const Badge = /* @__PURE__ */ Object.assign(BadgeImpl, { displayName: "Badge" });

