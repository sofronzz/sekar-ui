"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/** Avatar sizes mapped to fixed dimensions and fallback text size. */
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const AVATAR_SIZES: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

const STATUS_COLORS = {
  online: "bg-success",
  offline: "bg-content-muted",
  away: "bg-warning",
  busy: "bg-danger",
} as const;

/** Status dot shown at the avatar's bottom-right corner. */
export type AvatarStatus = keyof typeof STATUS_COLORS;

/** Allows `AvatarGroup` to pass its size down to child avatars. */
const AvatarSizeContext = React.createContext<AvatarSize | undefined>(undefined);

/**
 * Derive up to two uppercase initials from a display name.
 *
 * @param name - Person or entity name.
 * @returns One or two letters, or `"?"` when the name is empty.
 */
export function getAvatarInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0] ?? "";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

export interface AvatarProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Image URL. Falls back to initials when missing or failing to load. */
  src?: string;
  /** Alternative text for the image (also used for initials when `name` is absent). */
  alt?: string;
  /** Display name used to derive fallback initials. */
  name?: string;
  /** Custom fallback content instead of initials. */
  fallback?: React.ReactNode;
  /** Size preset. Inherits from `AvatarGroup` when omitted. */
  size?: AvatarSize;
  /** Shape of the avatar frame. Default `"circle"`. */
  shape?: "circle" | "square";
  /** Optional presence indicator. */
  status?: AvatarStatus;
  /** Called when the image fails to load. */
  onImageError?: () => void;
}

/**
 * Circular (or square) user/entity avatar with image-load fallback to
 * initials and an optional presence indicator.
 */
const AvatarImpl = /* @__PURE__ */ React.forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      src,
      alt,
      name,
      fallback,
      size,
      shape = "circle",
      status,
      className,
      onImageError,
      ...props
    },
    ref,
  ) => {
    const inheritedSize = React.useContext(AvatarSizeContext);
    const resolvedSize = size ?? inheritedSize ?? "md";
    const [failed, setFailed] = React.useState(false);

    React.useEffect(() => {
      setFailed(false);
    }, [src]);

    const label = alt ?? name ?? "";
    const showImage = Boolean(src) && !failed;
    const initials = getAvatarInitials(name ?? alt ?? "");

    return (
      <span
        ref={ref}
        data-slot="avatar"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center",
          AVATAR_SIZES[resolvedSize],
          className,
        )}
        {...props}
      >
        <span
          className={cn(
            "flex h-full w-full items-center justify-center overflow-hidden border-2 border-border-strong bg-surface-alt font-display font-bold text-content shadow-pop-sm",
            shape === "circle" ? "rounded-full" : "rounded-md",
          )}
        >
          {showImage ? (
            <img
              src={src}
              alt={label}
              className="h-full w-full object-cover"
              onError={() => {
                setFailed(true);
                onImageError?.();
              }}
            />
          ) : (
            <span
              role={label ? "img" : undefined}
              aria-label={label || undefined}
              aria-hidden={label ? undefined : true}
              className="select-none leading-none"
            >
              {fallback ?? initials}
            </span>
          )}
        </span>
        {status ? (
          <span
            data-slot="avatar-status"
            data-status={status}
            aria-hidden
            className={cn(
              "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-surface",
              STATUS_COLORS[status],
            )}
          />
        ) : null}
      </span>
    );
  },
);
export const Avatar = /* @__PURE__ */ Object.assign(AvatarImpl, { displayName: "Avatar" });


export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum number of visible avatars before collapsing into `+N`. Default `4`. */
  max?: number;
  /** Size applied to every avatar in the group. Default `"md"`. */
  size?: AvatarSize;
  children?: React.ReactNode;
}

/**
 * Overlapping avatar stack that collapses overflow into a `+N` counter.
 */
const AvatarGroupImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ max = 4, size = "md", className, children, ...props }, ref) => {
    const { messages } = useSekarLocale();
    const items = React.Children.toArray(children).filter(React.isValidElement);
    const visible = max > 0 ? items.slice(0, max) : items;
    const hidden = items.length - visible.length;

    return (
      <AvatarSizeContext.Provider value={size}>
        <div
          ref={ref}
          data-slot="avatar-group"
          className={cn("flex items-center", className)}
          {...props}
        >
          <div className="flex -space-x-2">
            {visible.map((child, index) => (
              <span
                key={child.key ?? index}
                className="inline-flex rounded-full ring-2 ring-surface"
              >
                {child}
              </span>
            ))}
            {hidden > 0 ? (
              <span
                role="img"
                aria-label={messages.avatar.more(hidden)}
                data-slot="avatar-group-overflow"
                className={cn(
                  "inline-flex items-center justify-center rounded-full border-2 border-border-strong bg-accent font-display font-bold text-[color:var(--k-color-accent-text)] shadow-pop-sm ring-2 ring-surface",
                  AVATAR_SIZES[size],
                )}
              >
                +{hidden}
              </span>
            ) : null}
          </div>
        </div>
      </AvatarSizeContext.Provider>
    );
  },
);
export const AvatarGroup = /* @__PURE__ */ Object.assign(AvatarGroupImpl, { displayName: "AvatarGroup" });

