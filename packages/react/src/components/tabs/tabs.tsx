"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { inertProps } from "../../lib/inert";
import { toSafeId } from "../../lib/id";
import { useSekarLocale } from "../../localization";

type TabsOrientation = "horizontal" | "vertical";

interface TabsContextValue {
  /** Active tab value. */
  value: string;
  /** Change the active tab. */
  setValue: (value: string) => void;
  /** ID prefix for aria-controls / aria-labelledby. */
  baseId: string;
  /** Layout orientation for keyboard navigation. */
  orientation: TabsOrientation;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("Tabs components must be used within <Tabs>");
  return ctx;
}

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Active tab (controlled). */
  value?: string;
  /** Initial tab when uncontrolled. */
  defaultValue?: string;
  /** Callback when the tab changes. */
  onValueChange?: (value: string) => void;
  /** Keyboard/navigation orientation. Default `"horizontal"`. */
  orientation?: TabsOrientation;
}

/**
 * Sekar tab container (controlled / uncontrolled).
 *
 * Provides context for `TabsList`, `TabsTrigger`, and `TabsContent` so tab
 * navigation stays accessible (tablist/tab/tabpanel roles).
 */
const TabsImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      value: controlled,
      defaultValue = "",
      onValueChange,
      orientation = "horizontal",
      className,
      ...props
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const value = controlled ?? uncontrolled;
    const baseId = React.useId();

    const setValue = React.useCallback(
      (next: string) => {
        if (controlled === undefined) setUncontrolled(next);
        onValueChange?.(next);
      },
      [controlled, onValueChange],
    );

    const context = React.useMemo(
      () => ({ value, setValue, baseId, orientation }),
      [value, setValue, baseId, orientation],
    );

    return (
      <TabsContext.Provider value={context}>
        <div
          ref={ref}
          data-slot="tabs"
          className={cn("flex flex-col gap-4", className)}
          {...props}
        />
      </TabsContext.Provider>
    );
  },
);
export const Tabs = /* @__PURE__ */ Object.assign(TabsImpl, { displayName: "Tabs" });


export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

/**
 * List of tab triggers.
 *
 * Supports ArrowLeft / ArrowRight (horizontal) or ArrowUp / ArrowDown
 * (vertical) plus Home / End keyboard navigation.
 */
const TabsListImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, TabsListProps>(
  (
    {
      className,
      onKeyDown,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...props
    },
    ref,
  ) => {
    const ctx = useTabsContext();
    const { messages } = useSekarLocale();
    const listRef = React.useRef<HTMLDivElement | null>(null);

    const setListRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        listRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // If the active tab is disabled, make sure another enabled tab is tabbable.
    React.useEffect(() => {
      const list = listRef.current;
      if (!list) return;
      const tabs = Array.from(
        list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'),
      );
      if (tabs.length === 0) return;
      if (tabs.some((tab) => tab.tabIndex === 0)) return;
      tabs[0]!.tabIndex = 0;
    });

    return (
      <div
        ref={setListRef}
        role="tablist"
        aria-orientation={ctx.orientation}
        aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : messages.tabs.label)}
        aria-labelledby={ariaLabelledBy}
        className={cn(
          "k-panel-alt inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-md p-1",
          className,
        )}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          const previousKey = ctx.orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
          const nextKey = ctx.orientation === "vertical" ? "ArrowDown" : "ArrowRight";
          const keys = [previousKey, nextKey, "Home", "End"];
          if (!keys.includes(event.key)) return;
          const tabs = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              '[role="tab"]:not([disabled])',
            ),
          );
          if (tabs.length === 0) return;
          const current = tabs.findIndex((tab) => tab === document.activeElement);
          let next = current;
          if (event.key === previousKey) {
            next = current <= 0 ? tabs.length - 1 : current - 1;
          }
          if (event.key === nextKey) {
            next = current >= tabs.length - 1 ? 0 : current + 1;
          }
          if (event.key === "Home") next = 0;
          if (event.key === "End") next = tabs.length - 1;
          event.preventDefault();
          tabs[next]?.focus();
          tabs[next]?.click();
        }}
        {...props}
      />
    );
  },
);
export const TabsList = /* @__PURE__ */ Object.assign(TabsListImpl, { displayName: "TabsList" });


export interface TabsTriggerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /** Tab value for this trigger. */
  value: string;
}

/** Tab trigger button; the active tab uses the accent + ink border + pop shadow. */
const TabsTriggerImpl = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, children, disabled, onClick, ...props }, ref) => {
    const ctx = useTabsContext();
    const active = ctx.value === value;
    const safe = toSafeId(value);
    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={`${ctx.baseId}-tab-${safe}`}
        aria-selected={active}
        aria-controls={`${ctx.baseId}-panel-${safe}`}
        tabIndex={disabled ? -1 : active ? 0 : -1}
        disabled={disabled}
        data-state={active ? "active" : "inactive"}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          ctx.setValue(value);
        }}
        className={cn(
          "flex h-8 items-center justify-center rounded-md border-2 px-3 font-display text-sm font-semibold transition-[background-color,border-color,color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50",
          active
            ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
            : "border-transparent text-content-muted hover:bg-surface-alt hover:text-content",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);
export const TabsTrigger = /* @__PURE__ */ Object.assign(TabsTriggerImpl, { displayName: "TabsTrigger" });


export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tab value that shows this content. */
  value: string;
  /** Keep the panel mounted (hidden + inert) when its tab is inactive. */
  forceMount?: boolean;
}

/** Tab content panel; only rendered while its tab is active unless `forceMount`. */
const TabsContentImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, forceMount = false, ...props }, ref) => {
    const ctx = useTabsContext();
    const active = ctx.value === value;
    if (!active && !forceMount) return null;
    const safe = toSafeId(value);
    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`${ctx.baseId}-panel-${safe}`}
        aria-labelledby={`${ctx.baseId}-tab-${safe}`}
        hidden={!active || undefined}
        aria-hidden={active ? undefined : true}
        {...inertProps(!active)}
        data-state={active ? "active" : "inactive"}
        tabIndex={active ? 0 : undefined}
        className={cn(
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
          className,
        )}
        {...props}
      />
    );
  },
);
export const TabsContent = /* @__PURE__ */ Object.assign(TabsContentImpl, { displayName: "TabsContent" });

