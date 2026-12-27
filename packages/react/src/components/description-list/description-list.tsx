import * as React from "react";
import { cn } from "../../lib/cn";

export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {}

/**
 * Label–value description list.
 *
 * Uses a semantic `<dl>`; use `DescriptionItem` for each row.
 */
const DescriptionListImpl = /* @__PURE__ */ React.forwardRef<HTMLDListElement, DescriptionListProps>(
  ({ className, ...props }, ref) => (
    <dl ref={ref} data-slot="description-list" className={cn("flex flex-col", className)} {...props} />
  ),
);
export const DescriptionList = /* @__PURE__ */ Object.assign(DescriptionListImpl, { displayName: "DescriptionList" });


export interface DescriptionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Label / term on the left side. */
  label: React.ReactNode;
}

/** One description row: muted label on the left, bold value on the right. */
const DescriptionItemImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, DescriptionItemProps>(
  ({ className, label, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="description-item"
      className={cn(
        "flex flex-wrap items-start justify-between gap-2 border-b border-border py-2.5 last:border-0 last:pb-0 first:pt-0",
        className,
      )}
      {...props}
    >
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-content-muted">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold text-content">
        {children}
      </dd>
    </div>
  ),
);
export const DescriptionItem = /* @__PURE__ */ Object.assign(DescriptionItemImpl, { displayName: "DescriptionItem" });

