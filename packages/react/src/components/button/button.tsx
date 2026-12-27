import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Sekar button variants (v1).
 *
 * Solid-colored buttons (purple primary, yellow secondary) with a 2px ink
 * border and a hard pop shadow. On hover the button shifts up-left so its
 * black shadow appears to grow; when pressed it settles back flush.
 */
export const buttonVariants = /* @__PURE__ */ cva(
  "inline-flex select-none items-center justify-center gap-2 rounded-md border-[3px] border-border-strong font-display text-sm font-semibold leading-none shadow-pop-md transition-[transform,box-shadow,background-color,border-color] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-lg active:translate-x-0 active:translate-y-0 active:shadow-pop-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-accent text-[color:var(--k-color-accent-text)]",
        secondary: "bg-gold text-[color:var(--k-color-text)]",
        outline: "bg-surface text-content",
        ghost:
          "border-transparent bg-transparent text-content shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-surface-alt hover:shadow-none active:shadow-none",
        danger: "bg-danger text-[color:var(--k-color-accent-text)]",
      },
      size: {
        sm: "h-8 px-2.5 text-xs",
        md: "h-10 px-3",
        lg: "h-12 px-4 text-lg",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

/** Sekar button — solid color, ink border, shadow grows on hover. */
const ButtonImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
export const Button = /* @__PURE__ */ Object.assign(ButtonImpl, { displayName: "Button" });

