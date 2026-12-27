# Components

All React components are exported from `@sofronzz/sekar-ui` (sourced from the internal
`@sekar/react` package) and share the same tokens and compiled styles.

```tsx
import "@sofronzz/sekar-ui/styles.css";
import { Button, DataTable, Plus } from "@sofronzz/sekar-ui";
```

## Primitives & inputs

- `Button` — `variant`: `primary`, `secondary`, `outline`, `ghost`, `danger`; `size`: `sm`, `md`, `lg`, `icon`
- `Badge` — `variant`: `success`, `warning`, `error`, `info`, `pending`, `accent`, `neutral`; `size`: `sm`, `md`
- `Input`, `Textarea`, `Label`
- `SearchField` — icon + optional `shortcut`
- `Select` (`SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`) — Radix-based
- `Combobox` — searchable select with keyboard navigation; supports `name`,
  standard `aria-*` props, `onBlur`, and announces the active option via
  `aria-activedescendant`
- `DateInput` — custom calendar, ISO `yyyy-mm-dd` value, auto-flips when near viewport edge; calendar grid follows the ARIA datepicker pattern (arrow/Home/End/PageUp/PageDown, Enter/Space, Escape restores focus); `name` submits the ISO value
- `TimeInput` — `HH:mm` picker with labelled Hour/Minute listboxes, ArrowUp/Down/Home/End navigation, and Escape focus restore
- `Checkbox` — checked / indeterminate / disabled; `name`/`value`/`required` submit through a hidden input when checked
- `Switch`, `ToggleButton` (`Toggle` is a deprecated alias); `Switch` supports `name`/`value`/`required` form submission
- `Progress`, `Separator`, `Skeleton`
- `Spinner` — Sekar-style loading ring (ink outline + accent arc + pixel block); props `size`, `label`, `tone`: `accent` (default) | `current`
- `FileUpload` — file upload dropzone + file list (`value`, `onChange(files)`, `accept`, `multiple`, `maxSizeMb`, `maxFiles`, `disabled`, `messages`, `onValidationError`); client validation is UX-only — re-validate on the server
- `RichTextEditor` — dependency-free rich text editor (`value`, `onChange(html)`, `placeholder`, `readOnly`, `disabled`, `minHeight`, `sanitize`); externally supplied and dropped HTML is sanitized by default (`sanitize={false}` for trusted HTML); toolbar uses roving focus; inline link panel validates URLs
- `Grid` & `GridItem` — responsive 12-column grid (`cols`, `sm/md/lg/xl`, `gap`, `span`)
- `CodeBlock` — code block with language label + built-in copy button; `variant`: `panel` (default), `flat`; `labels` for localization

## Data display

- `DataTable` — client-side sorting, global search, column filters
  (manual options, auto-derived options, custom `match`), row selection +
  bulk actions (`toolbarActions`), pagination + page size selector, sticky
  header (`maxHeight`), row click, loading skeleton, empty state,
  keyboard-accessible sorting and clickable rows, localized labels via
  `labels`.
  - **Controlled/server-side:** `sort`/`onSortChange` or multi-sort
    `sorts`/`onSortsChange`/`defaultSorts`/`multiSort` (shift-click adds a sort),
    `page`/`onPageChange`, `pageSize`/`onPageSizeChange`/`defaultPageSize`,
    `search`/`onSearchChange`, `filterValues`/`onFilterChange`,
    `manualSorting`/`manualPagination`/`manualFiltering`, `totalRows`.
  - **Columns:** visibility (`columnVisibility`/`defaultColumnVisibility`/
    `onColumnVisibilityChange`/`columnVisibilityMenu`), ordering
    (`columnOrder`/`defaultColumnOrder`/`onColumnOrderChange`/
    `reorderableColumns` with drag or Alt+ArrowLeft/Right), resizing
    (`resizableColumns`, `columnWidths`/`defaultColumnWidths`/
    `onColumnWidthsChange`, per-column `resizable`), and sticky columns
    (`column.sticky: "left" | "right"`).
  - **Rows:** expansion (`renderExpandedRow`, `expandedRowKeys`/
    `defaultExpandedRowKeys`/`onExpandedRowChange`) and optional virtualization
    (`virtualized`, `rowHeight`, `overscan`; requires `maxHeight`).
  - Accessible `caption`/`aria-label`, `defaultSort`, `rowKey` (required in
    practice for selection/expansion), loading `aria-busy`, and a development
    warning when `selectable` is used without `rowKey`.
- `MetricCard`, `Card` (+ `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`)
- `Pagination` — `page`, `totalPages`, `onPageChange`, `siblings`, `labels` (`navigation`, `previous`, `next`); renders a labelled `<nav>` landmark
- `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`) — keyboard accessible; `orientation`: `horizontal` (default) | `vertical`; `TabsContent forceMount` keeps inactive panels hidden + inert
- `NavigationItem` — supports `asChild` to render router links
- `DescriptionList` & `DescriptionItem`
- `Timeline` & `TimelineItem` — tones: `default`, `success`, `warning`, `danger`
- `ContentState` — `loading`, `empty`, `error`; titles/descriptions accept `ReactNode`; loading uses `role="status"`

## Charts

`AreaChart`, `LineChart`, `BarChart`, `HorizontalBarChart`, `StackedBarChart`,
`DonutChart`, `Sparkline`, `CHART_PALETTE` — lightweight SVG/HTML charts with
hover tooltips and guide lines. Charts accept `ariaLabel`, expose a text summary
of their data (formatted with the active locale), and support Arrow/Home/End
keyboard inspection; `AreaChart`/`LineChart`/`BarChart`/`StackedBarChart` accept
`maxAxisLabels` (default 8) to thin crowded axes; tooltips clamp away from edges
and flip below the anchor near the top; `DonutChart` accepts `locale` and renders
`0` for empty data.

## Additional inputs, overlays & navigation

### Inputs & selection

- `Avatar` / `AvatarGroup` — image with `alt` and initials fallback, sizes
  `xs`–`xl`, `shape`, optional `status` dot; `AvatarGroup` collapses overflow
  with `max` and a localized “+N more” counter.
- `RadioGroup` / `RadioGroupItem` — Radix-based radio group with arrow-key
  navigation and native form fields.
- `Slider` — Radix-based; single value or `[min, max]` range thumbs; passes
  `aria-label`/`aria-labelledby` to the thumbs.
- `DateCalendar` — accessible month grid (exported as `DateCalendar` because
  `Calendar` is already the icon name). Props: `value`/`defaultValue`/`onChange`,
  `month`/`defaultMonth`/`onMonthChange`, `min`, `max`, `isDateDisabled`,
  `weekStartsOn`, `showOutsideDays`, `range`; roving tabindex with
  Arrow/Home/End/PageUp/PageDown/Enter; locale-aware month/weekday names.
- `DateRangePicker` — popover with two calendars; picks start then end
  (reversed selection normalized); `value`/`defaultValue`/`onChange`,
  `${name}-start`/`${name}-end` hidden inputs, `min`/`max`.

### Overlays & navigation

- `Breadcrumb` (`BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`,
  `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`) — `<nav>` with
  localized label, `aria-current="page"`, decorative separators and `asChild`
  for router links.
- `Popover` (`PopoverTrigger`, `PopoverContent`, `PopoverAnchor`, `PopoverClose`)
  and `HoverCard` (`HoverCardTrigger`, `HoverCardContent`) — portal overlays in the
  Sekar panel style.
- `ContextMenu` and `Menubar` — full Radix surfaces (items, submenus, radio and
  checkbox items, labels, separators, shortcuts) matching `DropdownMenu`.
- `CommandPalette` — dialog-based command list (`items` with `group`, `keywords`,
  `shortcut`, `disabled`), filterable with Arrow/Home/End/Enter navigation and
  `aria-activedescendant`; props `open`/`onOpenChange`, `placeholder`,
  `emptyMessage`, `filter`, `onSelect`.
- `TreeView` — WAI-ARIA tree with roving tabindex, ArrowUp/Down/Left/Right,
  Home/End, Enter/Space; controlled or uncontrolled `expandedIds` and
  `selectedId`.
- `ScrollArea` — custom scrollbars (`orientation`: `vertical` | `horizontal` |
  `both`) with low-level primitives exported.

### Layout

- `ResizablePanelGroup` / `ResizablePanel` / `ResizableHandle` — dependency-free
  pointer + keyboard resizing (`defaultSize`, `minSize`, `maxSize`, `step`,
  `withHandle`), separator ARIA values, and `onLayout`.

## Disclosure & carousel

- `Accordion` (`AccordionItem`, `AccordionTrigger`, `AccordionContent`) — `type`: `single` (with `collapsible`) or `multiple`; controlled (`value`/`onValueChange`) or uncontrolled (`defaultValue`); keyboard ArrowUp/ArrowDown/Home/End
- `Collapsible` (`CollapsibleTrigger`, `CollapsibleContent`) — controlled (`open`/`onOpenChange`) or uncontrolled (`defaultOpen`); content supports `forceMount`
- `Carousel` (`CarouselContent`, `CarouselItem`, plus optional `CarouselPrevious`, `CarouselNext`, `CarouselDots`) — native scroll-snap; props `loop`, `labels` (`previous`, `next`, `goTo`), `controls`: `none` (default) | `buttons` | `dots` | `both`; items default `basis-full`, override with `className`

## Feedback & overlays

- `Alert` (`AlertTitle`, `AlertDescription`, `AlertAction`) — single unified alert. Props: `variant`: `info` | `success` | `warning` | `danger`, `title`, `description`, `action`, `onClose`, `closeLabel`, `icon` (default `true`), `role` (defaults to `status`, or `alert` for danger); or compose children with `AlertTitle`/`AlertDescription`/`AlertAction`. Replaces the former `InformationAlert` and `FeedbackBanner`.
- `Dialog` (`DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`) — `DialogContent` accepts `closeLabel` and `hideClose`
- `Sheet` (`SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`) — `SheetContent` accepts `closeLabel` and `hideClose`
- `DropdownMenu` (`DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuCheckboxItem`, `DropdownMenuItemIndicator`)
- `Tooltip` (`TooltipProvider`, `TooltipTrigger`, `TooltipContent`) — works standalone or inside a shared `TooltipProvider`
- `ToastProvider` + `useToast()` — `ToastProvider` accepts `maxToasts` and `messages` (`notifications`, `dismiss`); toasts pause on hover/focus and accept `duration: 0` to stay until dismissed

> `ToastProvider` is required at the app root to use `useToast()`. `TooltipProvider`
> is optional — `Tooltip` works standalone and falls back to a local provider.
> Overlay components must be used inside a client component (`"use client"` is
> set on the `@sofronzz/sekar-ui` entry).

## Icons

`@sofronzz/sekar-ui` also re-exports the custom SVG icons (24×24, stroke 2,
`currentColor`) plus `SekarLogo` from the internal `@sekar/icons` package.

## Utilities

- `cn` — class name merger (clsx + tailwind-merge)
- `SekarProvider`, `themeToCssVars`, `themeToCssText`, `getThemeInitScript`, `createSekarTheme`, `SekarTheme` — runtime theming, dark/system modes, SSR helpers
- `SekarLocaleProvider`, `useSekarLocale`, `createSekarLocale`, `resolveMessages`, `enUS`, `idID` — localization (`en-US`/`id-ID`), `Intl` date/number/currency helpers; see [`localization.md`](./localization.md)
- `./tailwind-preset` — Tailwind preset for consumers extending Tailwind

## Adding a component

1. Create `packages/react/src/components/<name>/<name>.tsx` with typed props and JSDoc.
2. Export it from `packages/react/src/index.ts` (this is re-exported by `@sofronzz/sekar-ui`).
3. Document it in `docs/components.md`.
4. Run `bun run typecheck`, `bun run test`, `bun run build` (and
   `bun run test:browser` when interactive behavior changes).
