"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

/** A node in a `TreeView`. */
export interface TreeViewItem {
  /** Unique identifier. */
  id: string;
  /** Visible label. */
  label: React.ReactNode;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Child nodes. */
  children?: TreeViewItem[];
  /** Disable selection/expansion. */
  disabled?: boolean;
}

export interface TreeViewProps {
  /** Root items. */
  items: TreeViewItem[];
  /** Expanded node ids (controlled). */
  expandedIds?: string[];
  /** Initially expanded node ids (uncontrolled). */
  defaultExpandedIds?: string[];
  /** Called whenever the expanded set changes. */
  onExpandedChange?: (expandedIds: string[]) => void;
  /** Selected node id (controlled). */
  selectedId?: string;
  /** Initially selected node id (uncontrolled). */
  defaultSelectedId?: string;
  /** Called when a node is selected. */
  onSelect?: (id: string, item: TreeViewItem) => void;
  /** Accessible label for the tree. */
  ariaLabel?: string;
  className?: string;
}

interface FlatNode {
  item: TreeViewItem;
  level: number;
  parentId: string | null;
  setSize: number;
  posInSet: number;
}

function flattenVisible(
  items: TreeViewItem[],
  expanded: Set<string>,
  level = 1,
  parentId: string | null = null,
  out: FlatNode[] = [],
): FlatNode[] {
  items.forEach((item, index) => {
    out.push({
      item,
      level,
      parentId,
      setSize: items.length,
      posInSet: index + 1,
    });
    if (item.children?.length && expanded.has(item.id)) {
      flattenVisible(item.children, expanded, level + 1, item.id, out);
    }
  });
  return out;
}


/**
 * Tree view implementing the WAI-ARIA tree pattern: roving tabindex,
 * ArrowUp/Down navigation among visible nodes, ArrowRight to expand / enter
 * children, ArrowLeft to collapse / move to parent, Home/End, and Enter/Space
 * to select.
 */
const TreeViewImpl = /* @__PURE__ */ React.forwardRef<HTMLUListElement, TreeViewProps>(
  (
    {
      items,
      expandedIds,
      defaultExpandedIds,
      onExpandedChange,
      selectedId,
      defaultSelectedId,
      onSelect,
      ariaLabel,
      className,
    },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    const [internalExpanded, setInternalExpanded] = React.useState<string[]>(
      defaultExpandedIds ?? [],
    );
    const expandedList = expandedIds ?? internalExpanded;
    const expandedSet = React.useMemo(() => new Set(expandedList), [expandedList]);

    const [internalSelected, setInternalSelected] = React.useState<string | undefined>(
      defaultSelectedId,
    );
    const selected = selectedId !== undefined ? selectedId : internalSelected;

    const visible = React.useMemo(
      () => flattenVisible(items, expandedSet),
      [items, expandedSet],
    );

    const firstId = visible[0]?.item.id ?? null;
    const [activeId, setActiveId] = React.useState<string | null>(
      selected ?? defaultSelectedId ?? firstId,
    );

    const nodeRefs = React.useRef(new Map<string, HTMLLIElement>());

    // Keep the active node visible after collapse or item changes.
    React.useEffect(() => {
      if (activeId && visible.some((node) => node.item.id === activeId)) return;
      const fallback =
        (selected && visible.some((node) => node.item.id === selected) ? selected : null) ??
        visible.find((node) => !node.item.disabled)?.item.id ??
        firstId;
      setActiveId(fallback);
    }, [visible, activeId, selected, firstId]);

    const setExpanded = (next: string[]) => {
      if (expandedIds === undefined) setInternalExpanded(next);
      onExpandedChange?.(next);
    };

    const expand = (id: string) => {
      if (expandedSet.has(id)) return;
      setExpanded([...expandedList, id]);
    };

    const collapse = (id: string) => {
      if (!expandedSet.has(id)) return;
      setExpanded(expandedList.filter((value) => value !== id));
    };

    const focusNode = (id: string) => {
      setActiveId(id);
      nodeRefs.current.get(id)?.focus();
    };

    const selectNode = (item: TreeViewItem) => {
      if (item.disabled) return;
      if (selectedId === undefined) setInternalSelected(item.id);
      onSelect?.(item.id, item);
    };

    const activeIndex = activeId ? visible.findIndex((node) => node.item.id === activeId) : -1;

    const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
      if (visible.length === 0) return;
      // Prefer the actually focused DOM node so rapid key presses never use a
      // stale `activeId` from an uncommitted render.
      const focusedEl = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-node-id]',
      );
      const currentId = focusedEl?.dataset.nodeId ?? activeId;
      const currentIndex = currentId
        ? visible.findIndex((node) => node.item.id === currentId)
        : activeIndex;
      const current = currentIndex >= 0 ? visible[currentIndex] : undefined;
      if (!current) return;
      const { item } = current;
      const hasChildren = Boolean(item.children?.length);
      const isExpanded = expandedSet.has(item.id);
      const enabledAt = (start: number, direction: 1 | -1): FlatNode | undefined => {
        let cursor = start;
        while (cursor >= 0 && cursor < visible.length) {
          const candidate = visible[cursor];
          if (candidate && !candidate.item.disabled) return candidate;
          cursor += direction;
        }
        return undefined;
      };

      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault();
          const next = enabledAt(currentIndex + 1, 1);
          if (next) focusNode(next.item.id);
          break;
        }
        case "ArrowUp": {
          event.preventDefault();
          const previous = enabledAt(currentIndex - 1, -1);
          if (previous) focusNode(previous.item.id);
          break;
        }
        case "Home": {
          event.preventDefault();
          const first = enabledAt(0, 1);
          if (first) focusNode(first.item.id);
          break;
        }
        case "End": {
          event.preventDefault();
          const last = enabledAt(visible.length - 1, -1);
          if (last) focusNode(last.item.id);
          break;
        }
        case "ArrowRight": {
          event.preventDefault();
          if (!hasChildren || item.disabled) break;
          if (!isExpanded) {
            expand(item.id);
          } else {
            const child = item.children?.find((node) => !node.disabled);
            if (child) focusNode(child.id);
          }
          break;
        }
        case "ArrowLeft": {
          event.preventDefault();
          if (hasChildren && isExpanded) {
            collapse(item.id);
          } else if (current.parentId) {
            focusNode(current.parentId);
          }
          break;
        }
        case "Enter":
        case " ": {
          event.preventDefault();
          selectNode(item);
          break;
        }
        default:
          break;
      }
    };

    const renderItems = (nodes: TreeViewItem[], level: number) =>
      nodes.map((item, index) => {
        const hasChildren = Boolean(item.children?.length);
        const isExpanded = expandedSet.has(item.id);
        const isSelected = selected === item.id;
        const isActive = activeId === item.id;
        const isDisabled = Boolean(item.disabled);

        return (
          <li
            key={item.id}
            role="treeitem"
            aria-level={level}
            aria-setsize={nodes.length}
            aria-posinset={index + 1}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
            aria-disabled={isDisabled || undefined}
            aria-label={typeof item.label === "string" ? item.label : undefined}
            data-slot="tree-view-item"
            data-node-id={item.id}
            data-state={isExpanded ? "open" : "closed"}
            tabIndex={isActive ? 0 : -1}
            ref={(node) => {
              if (node) nodeRefs.current.set(item.id, node);
              else nodeRefs.current.delete(item.id);
            }}
            onClick={(event) => {
              event.stopPropagation();
              if (isDisabled) return;
              const target = event.target as HTMLElement;
              if (target.closest("[data-tree-toggle]") && hasChildren) {
                if (isExpanded) collapse(item.id);
                else expand(item.id);
              } else {
                setActiveId(item.id);
                selectNode(item);
              }
            }}
            onFocus={() => setActiveId(item.id)}
            className="outline-none"
          >
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-sm px-2 py-1.5 font-display text-sm text-content transition-colors",
                isSelected && "bg-accent-soft font-semibold",
                !isDisabled && "cursor-pointer hover:bg-surface-alt",
                isActive && "focus-visible:ring-2 focus-visible:ring-accent-strong",
                isDisabled && "cursor-not-allowed opacity-50",
              )}
            >
              {hasChildren ? (
                <span
                  data-tree-toggle
                  aria-hidden
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-content-muted"
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn("transition-transform", isExpanded && "rotate-90")}
                  >
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </span>
              ) : (
                <span aria-hidden className="inline-block h-4 w-4 shrink-0" />
              )}
              {item.icon ? (
                <span aria-hidden className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                  {item.icon}
                </span>
              ) : null}
              <span className="min-w-0 truncate">{item.label}</span>
            </div>

            {hasChildren && isExpanded ? (
              <ul role="group" className="ml-4 border-l-2 border-border-subtle pl-1">
                {renderItems(item.children ?? [], level + 1)}
              </ul>
            ) : null}
          </li>
        );
      });

    return (
      <ul
        ref={ref}
        role="tree"
        aria-label={ariaLabel ?? messages.treeView.label}
        data-slot="tree-view"
        onKeyDown={onKeyDown}
        className={cn("w-full", className)}
      >
        {renderItems(items, 1)}
      </ul>
    );
  },
);
export const TreeView = /* @__PURE__ */ Object.assign(TreeViewImpl, { displayName: "TreeView" });

