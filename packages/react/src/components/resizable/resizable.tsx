"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/** Orientation of a resizable panel group. */
export type ResizableOrientation = "horizontal" | "vertical";

interface GroupContextValue {
  orientation: ResizableOrientation;
  sizes: number[];
  minSizes: number[];
  maxSizes: number[];
  groupRef: React.RefObject<HTMLDivElement | null>;
  setSizes: (next: number[]) => void;
}

const GroupContext = React.createContext<GroupContextValue | null>(null);
const PanelContext = React.createContext<{ index: number } | null>(null);
const HandleContext = React.createContext<{ index: number; step: number; disabled?: boolean } | null>(
  null,
);

function useGroupContext(componentName: string): GroupContextValue {
  const context = React.useContext(GroupContext);
  if (!context) {
    throw new Error(`${componentName} must be rendered inside ResizablePanelGroup`);
  }
  return context;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/* ============================ Panel group ============================ */

export interface ResizablePanelGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Layout direction of the panels. Default `"horizontal"`. */
  orientation?: ResizableOrientation;
  /** Called with the new percentage sizes whenever they change. */
  onLayout?: (sizes: number[]) => void;
}

interface PanelMeta {
  index: number;
  defaultSize: number;
  minSize: number;
  maxSize: number;
}

function collectPanelMeta(children: React.ReactNode): PanelMeta[] {
  const metas: PanelMeta[] = [];
  let index = 0;
  for (const child of React.Children.toArray(children)) {
    if (!React.isValidElement(child)) continue;
    if (child.type === ResizablePanel) {
      const props = child.props as ResizablePanelProps;
      metas.push({
        index,
        defaultSize: props.defaultSize ?? 0,
        minSize: props.minSize ?? 0,
        maxSize: props.maxSize ?? 100,
      });
      index += 1;
    }
  }
  return metas;
}

function initialSizes(metas: PanelMeta[]): number[] {
  if (metas.length === 0) return [];
  const specified = metas.map((meta) => meta.defaultSize);
  const totalSpecified = specified.reduce((sum, value) => sum + value, 0);
  if (totalSpecified <= 0) {
    return metas.map(() => 100 / metas.length);
  }
  // Treat values that do not sum to ~100 as relative weights.
  const scale = 100 / totalSpecified;
  return specified.map((value) => value * scale);
}

/**
 * Resizable panel group. Place `ResizablePanel` and `ResizableHandle` as direct
 * children; sizes are stored as percentages that always sum to 100.
 */
const ResizablePanelGroupImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ResizablePanelGroupProps>(
  ({ orientation = "horizontal", onLayout, className, style, children, ...props }, forwardedRef) => {
    const internalRef = React.useRef<HTMLDivElement | null>(null);
    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const metas = collectPanelMeta(children);
    const panelCount = metas.length;
    const [sizes, setSizesState] = React.useState<number[]>(() => initialSizes(metas));

    // Reconcile when the number of panels changes (dynamic compositions).
    React.useEffect(() => {
      setSizesState((current) => {
        if (current.length === panelCount) return current;
        return initialSizes(metas);
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [panelCount]);

    const setSizes = React.useCallback(
      (next: number[]) => {
        setSizesState(next);
        onLayout?.(next);
      },
      [onLayout],
    );

    const minSizes = metas.map((meta) => meta.minSize);
    const maxSizes = metas.map((meta) => meta.maxSize);

    const contextValue = React.useMemo<GroupContextValue>(
      () => ({
        orientation,
        sizes,
        minSizes,
        maxSizes,
        groupRef: internalRef,
        setSizes,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [orientation, sizes, setSizes, minSizes.join(","), maxSizes.join(",")],
    );

    let panelIndex = 0;
    const rendered = React.Children.map(children, (child, index) => {
      if (!React.isValidElement(child)) return child;
      if (child.type === ResizablePanel) {
        const idx = panelIndex;
        panelIndex += 1;
        return (
          <PanelContext.Provider key={child.key ?? `panel-${index}`} value={{ index: idx }}>
            {child}
          </PanelContext.Provider>
        );
      }
      if (child.type === ResizableHandle) {
        const handleIndex = Math.max(panelIndex - 1, 0);
        return (
          <HandleContext.Provider key={child.key ?? `handle-${index}`} value={{ index: handleIndex, step: 5 }}>
            {child}
          </HandleContext.Provider>
        );
      }
      return child;
    });

    return (
      <GroupContext.Provider value={contextValue}>
        <div
          ref={setRef}
          data-slot="resizable-panel-group"
          data-orientation={orientation}
          className={cn(
            "flex h-full w-full",
            orientation === "vertical" ? "flex-col" : "flex-row",
            className,
          )}
          style={style}
          {...props}
        >
          {rendered}
        </div>
      </GroupContext.Provider>
    );
  },
);
export const ResizablePanelGroup = /* @__PURE__ */ Object.assign(ResizablePanelGroupImpl, { displayName: "ResizablePanelGroup" });


/* ============================ Panel ============================ */

export interface ResizablePanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Initial size in percent (or relative weight when sizes do not sum to 100). */
  defaultSize?: number;
  /** Minimum size in percent. Default `0`. */
  minSize?: number;
  /** Maximum size in percent. Default `100`. */
  maxSize?: number;
}

/**
 * A resizable panel. Must be a direct child of `ResizablePanelGroup`.
 */
const ResizablePanelImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  ({ className, style, children, defaultSize: _defaultSize, minSize: _minSize, maxSize: _maxSize, ...props }, ref) => {
    const group = useGroupContext("ResizablePanel");
    const panel = React.useContext(PanelContext);
    const index = panel?.index ?? 0;
    const size = group.sizes[index] ?? 100 / Math.max(group.sizes.length, 1);

    return (
      <div
        ref={ref}
        data-slot="resizable-panel"
        data-panel-index={index}
        className={cn("min-h-0 min-w-0 overflow-hidden", className)}
        style={{ flexGrow: size, flexShrink: 1, flexBasis: 0, ...style }}
        {...props}
      >
        {children}
      </div>
    );
  },
);
export const ResizablePanel = /* @__PURE__ */ Object.assign(ResizablePanelImpl, { displayName: "ResizablePanel" });


/* ============================ Handle ============================ */

export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Keyboard resize step in percent. Default `5`. */
  step?: number;
  /** Render a visible grip indicator. Default `false`. */
  withHandle?: boolean;
  /** Disable dragging and keyboard resizing. */
  disabled?: boolean;
  /** Accessible label for the separator. */
  ariaLabel?: string;
}

/**
 * Draggable splitter between two panels. Supports pointer dragging and
 * keyboard resizing (arrow keys), exposing the separator ARIA values.
 */
const ResizableHandleImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ResizableHandleProps>(
  ({ className, step: stepProp, withHandle = false, disabled, ariaLabel, ...props }, ref) => {
    const { messages } = useSekarLocale();
    const group = useGroupContext("ResizableHandle");
    const handle = React.useContext(HandleContext);
    const index = handle?.index ?? 0;
    const step = stepProp ?? handle?.step ?? 5;
    const isDisabled = disabled ?? handle?.disabled ?? false;

    const dragRef = React.useRef<{
      startPos: number;
      startSizes: number[];
    } | null>(null);

    const applyDelta = (deltaPercent: number, baseSizes: number[]) => {
      const before = baseSizes[index] ?? 0;
      const after = baseSizes[index + 1] ?? 0;
      const total = before + after;
      const minBefore = group.minSizes[index] ?? 0;
      const maxBefore = group.maxSizes[index] ?? 100;
      const minAfter = group.minSizes[index + 1] ?? 0;
      const maxAfter = group.maxSizes[index + 1] ?? 100;
      const lower = Math.max(minBefore, total - maxAfter);
      const upper = Math.min(maxBefore, total - minAfter);
      if (lower > upper) return;
      const newBefore = clamp(before + deltaPercent, lower, upper);
      const newAfter = total - newBefore;
      const next = [...baseSizes];
      next[index] = newBefore;
      next[index + 1] = newAfter;
      group.setSizes(next);
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (isDisabled) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      dragRef.current = {
        startPos: group.orientation === "horizontal" ? event.clientX : event.clientY,
        startSizes: [...group.sizes],
      };
    };

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const rect = group.groupRef.current?.getBoundingClientRect();
      if (!rect) return;
      const totalPx = group.orientation === "horizontal" ? rect.width : rect.height;
      if (totalPx <= 0) return;
      const currentPos = group.orientation === "horizontal" ? event.clientX : event.clientY;
      const deltaPercent = ((currentPos - drag.startPos) / totalPx) * 100;
      applyDelta(deltaPercent, drag.startSizes);
    };

    const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      dragRef.current = null;
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (isDisabled) return;
      const horizontal = group.orientation === "horizontal";
      let delta = 0;
      switch (event.key) {
        case "ArrowLeft":
          if (!horizontal) return;
          delta = -step;
          break;
        case "ArrowRight":
          if (!horizontal) return;
          delta = step;
          break;
        case "ArrowUp":
          if (horizontal) return;
          delta = -step;
          break;
        case "ArrowDown":
          if (horizontal) return;
          delta = step;
          break;
        default:
          return;
      }
      event.preventDefault();
      applyDelta(delta, group.sizes);
    };

    const beforeSize = group.sizes[index] ?? 0;
    const afterSize = group.sizes[index + 1] ?? 0;
    const total = beforeSize + afterSize;

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={group.orientation === "horizontal" ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(beforeSize)}
        aria-valuemin={Math.round(group.minSizes[index] ?? 0)}
        aria-valuemax={Math.round(total - (group.minSizes[index + 1] ?? 0))}
        aria-label={ariaLabel ?? messages.resizable.handle}
        aria-disabled={isDisabled || undefined}
        tabIndex={isDisabled ? -1 : 0}
        data-slot="resizable-handle"
        data-orientation={group.orientation}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className={cn(
          "relative flex shrink-0 touch-none items-center justify-center border-border-strong bg-surface-alt transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
          group.orientation === "horizontal"
            ? "h-full w-2 cursor-col-resize border-x-2"
            : "h-2 w-full cursor-row-resize border-y-2",
          isDisabled && "pointer-events-none opacity-50",
          className,
        )}
        {...props}
      >
        {withHandle ? (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none block rounded-sm border-2 border-border-strong bg-surface shadow-pop-sm",
              group.orientation === "horizontal" ? "h-6 w-1" : "h-1 w-6",
            )}
          />
        ) : null}
      </div>
    );
  },
);
export const ResizableHandle = /* @__PURE__ */ Object.assign(ResizableHandleImpl, { displayName: "ResizableHandle" });

