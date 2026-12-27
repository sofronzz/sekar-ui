"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";
import { Dialog, DialogContent, DialogTitle } from "../dialog/dialog";

/** One selectable command in the palette. */
export interface CommandPaletteItem {
  /** Unique identifier. */
  id: string;
  /** Primary label shown and matched by default filtering. */
  label: string;
  /** Optional secondary text. */
  description?: string;
  /** Optional group heading. */
  group?: string;
  /** Extra words used for matching. */
  keywords?: string[];
  /** Leading icon. */
  icon?: React.ReactNode;
  /** Shortcut hint shown on the right (e.g. `⌘K`). */
  shortcut?: string;
  /** Disable selection. */
  disabled?: boolean;
  /** Per-item selection handler. */
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  /** Controlled open state. */
  open?: boolean;
  /** Called when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Available commands. */
  items: CommandPaletteItem[];
  /** Search input placeholder. */
  placeholder?: string;
  /** Shown when no commands match. */
  emptyMessage?: string;
  /** Accessible label for the dialog and input. */
  ariaLabel?: string;
  /** Called for every selection (in addition to the item's own `onSelect`). */
  onSelect?: (item: CommandPaletteItem) => void;
  /** Custom filter predicate; defaults to case-insensitive label/keyword matching. */
  filter?: (item: CommandPaletteItem, query: string) => boolean;
  className?: string;
}

function defaultFilter(item: CommandPaletteItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [item.label, item.description ?? "", item.group ?? "", ...(item.keywords ?? [])]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

/**
 * Command palette dialog: a searchable list of commands with keyboard
 * navigation (Arrow/Home/End to move, Enter to run, Escape to close).
 */
const CommandPaletteImpl = /* @__PURE__ */ React.forwardRef<HTMLInputElement, CommandPaletteProps>(
  (
    {
      open,
      onOpenChange,
      items,
      placeholder,
      emptyMessage,
      ariaLabel,
      onSelect,
      filter = defaultFilter,
      className,
    },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
    const isOpen = open ?? uncontrolledOpen;

    const setOpen = React.useCallback(
      (next: boolean) => {
        if (open === undefined) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [open, onOpenChange],
    );

    const [query, setQuery] = React.useState("");
    const [activeId, setActiveId] = React.useState<string | null>(null);
    const baseId = React.useId().replace(/:/g, "");
    const listId = `${baseId}-listbox`;

    const filtered = React.useMemo(
      () => items.filter((item) => filter(item, query)),
      [items, query, filter],
    );

    const grouped = React.useMemo(() => {
      const map = new Map<string, CommandPaletteItem[]>();
      for (const item of filtered) {
        const key = item.group ?? "";
        const list = map.get(key);
        if (list) list.push(item);
        else map.set(key, [item]);
      }
      return Array.from(map.entries());
    }, [filtered]);

    const ordered = React.useMemo(
      () => grouped.flatMap(([, list]) => list),
      [grouped],
    );
    const orderedKey = ordered.map((item) => item.id).join("\u0000");

    // Reset search and active item whenever the palette opens.
    React.useEffect(() => {
      if (!isOpen) return;
      setQuery("");
      setActiveId(items.find((item) => !item.disabled)?.id ?? null);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Keep the active item valid as the filtered list changes.
    React.useEffect(() => {
      if (ordered.length === 0) {
        setActiveId(null);
        return;
      }
      setActiveId((current) => {
        if (current && ordered.some((item) => item.id === current && !item.disabled)) {
          return current;
        }
        return ordered.find((item) => !item.disabled)?.id ?? null;
      });
    }, [orderedKey]); // eslint-disable-line react-hooks/exhaustive-deps

    const enabledItems = React.useMemo(
      () => ordered.filter((item) => !item.disabled),
      [ordered],
    );
    const activeIndex = activeId ? enabledItems.findIndex((item) => item.id === activeId) : -1;
    const activeOptionId = activeIndex >= 0 ? `${baseId}-opt-${activeIndex}` : undefined;

    React.useEffect(() => {
      if (!isOpen || activeIndex < 0) return;
      const node = document.getElementById(`${baseId}-opt-${activeIndex}`);
      node?.scrollIntoView?.({ block: "nearest" });
    }, [activeIndex, isOpen, baseId]);

    const selectItem = (item: CommandPaletteItem) => {
      if (item.disabled) return;
      item.onSelect?.();
      onSelect?.(item);
      setOpen(false);
    };

    const moveActive = (delta: number) => {
      if (enabledItems.length === 0) return;
      const next =
        activeIndex < 0
          ? delta > 0
            ? 0
            : enabledItems.length - 1
          : (activeIndex + delta + enabledItems.length) % enabledItems.length;
      const nextItem = enabledItems[next];
      if (nextItem) setActiveId(nextItem.id);
    };

    const resolvedPlaceholder = placeholder ?? messages.commandPalette.placeholder;
    const resolvedEmpty = emptyMessage ?? messages.commandPalette.empty;
    const resolvedLabel = ariaLabel ?? messages.commandPalette.label;

    return (
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent
          hideClose
          aria-label={resolvedLabel}
          className={cn(
            "k-panel top-[12vh] max-w-xl translate-y-0 gap-0 overflow-hidden p-0",
            className,
          )}
        >
          <DialogTitle className="sr-only">{resolvedLabel}</DialogTitle>
          <div className="flex items-center gap-2 border-b-2 border-border-strong px-4">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="shrink-0 text-content-muted"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={ref}
              type="text"
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeOptionId}
              aria-label={resolvedLabel}
              value={query}
              placeholder={resolvedPlaceholder}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              onKeyDown={(event) => {
                switch (event.key) {
                  case "ArrowDown":
                    event.preventDefault();
                    moveActive(1);
                    break;
                  case "ArrowUp":
                    event.preventDefault();
                    moveActive(-1);
                    break;
                  case "Home":
                    event.preventDefault();
                    if (enabledItems[0]) setActiveId(enabledItems[0].id);
                    break;
                  case "End":
                    event.preventDefault();
                    if (enabledItems.length > 0) {
                      setActiveId(enabledItems[enabledItems.length - 1]!.id);
                    }
                    break;
                  case "Enter": {
                    event.preventDefault();
                    const item = enabledItems[activeIndex] ?? enabledItems[0];
                    if (item) selectItem(item);
                    break;
                  }
                  default:
                    break;
                }
              }}
              className="h-12 w-full bg-transparent font-display text-sm text-content outline-none placeholder:text-content-muted"
            />
          </div>

          <div
            id={listId}
            role="listbox"
            aria-label={resolvedLabel}
            className="max-h-80 overflow-y-auto p-1.5"
          >
            {ordered.length === 0 ? (
              <div
                role="status"
                className="px-3 py-8 text-center font-display text-sm text-content-muted"
              >
                {resolvedEmpty}
              </div>
            ) : (
              grouped.map(([groupName, list]) => (
                <div
                  key={groupName || "__ungrouped"}
                  role="group"
                  aria-label={groupName || undefined}
                  className="[&+&]:mt-1.5"
                >
                  {groupName ? (
                    <div
                      aria-hidden
                      className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-content-muted"
                    >
                      {groupName}
                    </div>
                  ) : null}
                  {list.map((item) => {
                    const optionIndex = enabledItems.findIndex(
                      (enabled) => enabled.id === item.id,
                    );
                    const isActive = item.id === activeId;
                    return (
                      <div
                        key={item.id}
                        id={optionIndex >= 0 ? `${baseId}-opt-${optionIndex}` : undefined}
                        role="option"
                        aria-selected={isActive}
                        aria-disabled={item.disabled || undefined}
                        data-slot="command-palette-item"
                        onPointerMove={() => {
                          if (!item.disabled) setActiveId(item.id);
                        }}
                        onClick={() => selectItem(item)}
                        className={cn(
                          "flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-2 font-display text-sm text-content outline-none transition-colors",
                          isActive && "bg-surface-alt",
                          item.disabled && "cursor-not-allowed opacity-50",
                        )}
                      >
                        {item.icon ? (
                          <span className="shrink-0 text-content-muted" aria-hidden>
                            {item.icon}
                          </span>
                        ) : null}
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate font-semibold">{item.label}</span>
                          {item.description ? (
                            <span className="truncate text-xs text-content-muted">
                              {item.description}
                            </span>
                          ) : null}
                        </span>
                        {item.shortcut ? (
                          <span
                            aria-hidden
                            className="ml-auto shrink-0 rounded-sm border-2 border-border-strong bg-surface px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-content-muted"
                          >
                            {item.shortcut}
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  },
);
export const CommandPalette = /* @__PURE__ */ Object.assign(CommandPaletteImpl, { displayName: "CommandPalette" });

