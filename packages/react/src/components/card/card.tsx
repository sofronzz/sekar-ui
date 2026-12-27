import * as React from "react";
import { cn } from "../../lib/cn";

/** Card container in the pixel-panel style. */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Card header props. */
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Card title props. */
export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

/** Card description props. */
export interface CardDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {}

/** Card content props. */
export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Card footer props. */
export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Card container in the pixel-panel style. */
const CardImpl = /* @__PURE__ */ React.forwardRef<
  HTMLDivElement,
  CardProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card"
    className={cn("k-panel rounded-lg", className)}
    {...props}
  />
));
export const Card = /* @__PURE__ */ Object.assign(CardImpl, { displayName: "Card" });


/** Card header. */
const CardHeaderImpl = /* @__PURE__ */ React.forwardRef<
  HTMLDivElement,
  CardHeaderProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-header"
    className={cn("flex flex-col gap-1.5 p-4", className)}
    {...props}
  />
));
export const CardHeader = /* @__PURE__ */ Object.assign(CardHeaderImpl, { displayName: "CardHeader" });


/** Card title. */
const CardTitleImpl = /* @__PURE__ */ React.forwardRef<
  HTMLHeadingElement,
  CardTitleProps
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    data-slot="card-title"
    className={cn("font-display text-lg font-bold leading-tight text-content", className)}
    {...props}
  />
));
export const CardTitle = /* @__PURE__ */ Object.assign(CardTitleImpl, { displayName: "CardTitle" });


/** Card description. */
const CardDescriptionImpl = /* @__PURE__ */ React.forwardRef<
  HTMLParagraphElement,
  CardDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="card-description"
    className={cn("text-sm text-content-muted", className)}
    {...props}
  />
));
export const CardDescription = /* @__PURE__ */ Object.assign(CardDescriptionImpl, { displayName: "CardDescription" });


/** Card content. */
const CardContentImpl = /* @__PURE__ */ React.forwardRef<
  HTMLDivElement,
  CardContentProps
>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="card-content" className={cn("p-4 pt-0", className)} {...props} />
));
export const CardContent = /* @__PURE__ */ Object.assign(CardContentImpl, { displayName: "CardContent" });


/** Card footer. */
const CardFooterImpl = /* @__PURE__ */ React.forwardRef<
  HTMLDivElement,
  CardFooterProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-footer"
    className={cn("flex items-center gap-2 p-4 pt-0", className)}
    {...props}
  />
));
export const CardFooter = /* @__PURE__ */ Object.assign(CardFooterImpl, { displayName: "CardFooter" });

