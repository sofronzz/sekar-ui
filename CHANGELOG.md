# Changelog

All notable changes to Sekar are documented here.

## [Unreleased]

## [1.4.1] — 2026-12-27

### Fixed

- **React 19 compatibility** — force-mounted `Tabs`, `Accordion`, and
  `Collapsible` content now pass the `inert` attribute in a version-appropriate
  shape (`inert=""` on React 18, boolean `true` on React 19) through
  `inertProps()`. This removes the React 19 boolean-attribute warning and makes
  sure inactive panels are actually inert.
- **CI** — the React 19 compatibility matrix now upgrades React in both
  `packages/react` and `packages/ui`, so tests run against a single React copy.

## [1.4.0] — 2026-12-27

### Added — Phase 8 (quality engineering)

- **Coverage** — `@vitest/coverage-v8` with `bun run test:coverage`, coverage
  over both `packages/ui/src` and `packages/react/src`, thresholds (statements
  77, branches 68, functions 75, lines 80) and HTML/summary reports.
- **SSR smoke tests** — `ssr.render.test.tsx` renders the full component catalog
  with `renderToString` in a Node environment; `ssr.hydrate.test.tsx` verifies
  `hydrateRoot` produces no hydration mismatches and remains interactive.
- **Overlay axe tests** — open-state axe audits for Dialog, Sheet, DropdownMenu,
  Tooltip, ContextMenu, Menubar, Popover, HoverCard and Toast.
- **Tree-shaking fix** — component definitions use pure annotations and a
  singleton-free exports pattern so bundlers can drop unused components.
  Button-only bundle dropped from ~386 kB to ~30 kB (10 kB gzip); DataTable-only
  ~161 kB (54 kB gzip).
- **Packaging checks** — `bun run check:dist` (artifacts, exports map,
  `"use client"`, tokens, types), `bun run check:consumer` (TypeScript consumer
  typecheck + esbuild bundle + tree-shaking probe), `bun run size:check` with
  budgets in `size-limits.json`, and `bun run check:pack` (publint + attw
  `esm-only` profile).
- **Split CSS entry points** — additive `@sofronzz/sekar-ui/tokens.css`,
  `./base.css`, `./utilities.css`; `./styles.css` remains the combined bundle.
- **Browser coverage** — Playwright projects for Chromium, Firefox, and WebKit,
  plus a reduced-motion project; visual regression baselines for key fixtures;
  reduced-motion CSS now overrides higher-specificity state animations.
- **CI/CD** — CI matrix for Node 20/22 and React 18/19, Bun cache, browser job
  installing all three engines with artifact upload on failure, dependency
  review on PRs, and hardened publish workflow (tag-on-main check, protected `npm`
  environment, all packaging checks before publish, `.nvmrc` Node 22).
- **Dependencies** — removed unused `@radix-ui/react-slot`; added dev-only
  `@vitest/coverage-v8`, `publint`, `@arethetypeswrong/cli`, and `esbuild`.
- **Docs** — new `docs/quality.md` describing quality gates and scripts.

### Added — Phase 7 (new components)

- **Avatar / AvatarGroup** — image with `alt`, initials fallback (also on image
  error), sizes `xs`–`xl`, `circle`/`square`, optional `status` dot, and a
  collapsing `AvatarGroup` (`max`, localized “+N more”).
- **Breadcrumb** (`BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`,
  `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`) — `<nav>` with
  localized label, `aria-current="page"`, decorative separators, and `asChild`
  for router links.
- **RadioGroup / RadioGroupItem** — Radix-based, roving arrow navigation, native
  form fields via `name`.
- **Slider** — Radix-based, single or range thumbs, forwards `aria-label` /
  `aria-labelledby` to thumbs, keyboard support.
- **Popover** — Radix-based portal panel with Sekar tokens and open/close
  animations.
- **HoverCard** — Radix-based hover/focus card.
- **ScrollArea** — Radix-based custom scroll container (vertical/horizontal/both)
  with low-level primitives exported.
- **ContextMenu** — full Radix context menu surface (items, submenus, radio and
  checkbox items, labels, separators, shortcuts).
- **Menubar** — full Radix menubar surface matching the DropdownMenu API.
- **DateCalendar** (exported as `DateCalendar`; the `Calendar` name is kept for
  the existing icon) — accessible month grid with roving tabindex,
  Arrow/Home/End/PageUp/PageDown, Enter/Space, `min`/`max`, `isDateDisabled`,
  range highlighting, controlled month/value, and locale-aware month/weekday
  names plus week start.
- **DateRangePicker** — popover with two side-by-side calendars, start/end
  selection (reversed order normalized), range highlight, hidden `${name}-start`
  / `${name}-end` form inputs.
- **CommandPalette** — dialog-based searchable command list with grouping,
  `aria-activedescendant`, Arrow/Home/End/Enter navigation, custom `filter`, and
  localized placeholder/empty states.
- **ResizablePanelGroup / ResizablePanel / ResizableHandle** — dependency-free
  pointer + keyboard resizing with percentage sizes, `minSize`/`maxSize`, and
  separator ARIA values.
- **TreeView** — WAI-ARIA tree pattern with roving tabindex, ArrowRight/Left
  expand/collapse, ArrowUp/Down/Home/End, Enter/Space selection, controlled or
  uncontrolled expansion and selection.
- **Localization** — new `breadcrumb`, `avatar`, `commandPalette`, `treeView`,
  and `resizable` message groups in `en-US` and `id-ID`.
- **Dependencies** — added `@radix-ui/react-radio-group`, `react-slider`,
  `react-popover`, `react-context-menu`, `react-hover-card`, `react-scroll-area`,
  and `react-menubar` (complex a11y patterns, consistent with existing Radix usage).
- **Tests** — 25 unit tests + 2 axe suites, plus Playwright keyboard/axe coverage
  through a new `phase7` fixture scenario.

### Added — Phase 6 (Charts improvement)

- **Locale-aware values** — chart summaries, tooltips, `showValues`, stacked-bar
  totals and sparkline labels now use the active locale's number formatter
  (`useSekarLocale`), and `DonutChart` legend percentages use locale percent
  formatting.
- **Axis label thinning** — new `maxAxisLabels` (default `8`) on `AreaChart`,
  `LineChart`, `BarChart` and `StackedBarChart`; overflow labels are hidden from
  assistive tech while keeping even spacing and first/last labels.
- **Tooltip edge handling** — tooltips are clamped horizontally (12%–88%) and
  flip below the anchor near the top edge, preventing clipping.
- **Performance** — `AreaChart`/`LineChart`/`Sparkline` geometry is memoized,
  `DonutChart` total is memoized, and pointer hover uses a cached bounding rect
  (`usePointerHoverIndex`) instead of reading layout on every pointer move.
- **Stability** — new `data-slot` attributes on every chart root, and
  `aria-label` defaults derive from the localized chart name + formatted summary.
- **Tests** — 9 Phase 6 tests: locale formatting, keyboard navigation,
  tooltip clamping/flip, axis thinning, `data-slot`, and an axe audit across all
  chart types.

### Added — Phase 5 (DataTable evolution)

- **Multi-sort** — `sorts`/`onSortsChange`/`defaultSorts` and `multiSort`
  (shift-click adds toggles a sort), ordered sort priority indicator, secondary
  sort support while keeping `sort`/`onSortChange`/`defaultSort` compatible.
- **Column visibility** — `columnVisibility`/`defaultColumnVisibility`/
  `onColumnVisibilityChange` plus an accessible `columnVisibilityMenu`
  (DropdownMenu checkbox items).
- **Column ordering** — `columnOrder`/`defaultColumnOrder`/`onColumnOrderChange`
  and `reorderableColumns` (drag header or Alt+ArrowLeft/ArrowRight).
- **Column resizing** — `resizableColumns`, `columnWidths`/`defaultColumnWidths`/
  `onColumnWidthsChange`, per-column `resizable`; pointer drag and keyboard
  ArrowLeft/Right handles with separator ARIA values.
- **Row expansion** — `renderExpandedRow`, `expandedRowKeys`/
  `defaultExpandedRowKeys`/`onExpandedRowChange` with `aria-expanded`/
  `aria-controls` and localized expand/collapse labels.
- **Sticky columns** — `column.sticky: "left" | "right"` with computed offsets
  and sticky backgrounds.
- **Optional virtualization** — `virtualized`, `rowHeight`, `overscan` with
  spacer rows; operates on the current page/supplied rows and requires
  `maxHeight`.
- **Performance/consistency** — visible/ordered column memos, column map reused
  through sorting/filtering, selection/expansion key pruning, localized new
  DataTable labels, and new `DataTableColumnVisibility`/`DataTableColumnWidths`
  exports.
- **Tests** — 15 DataTable Phase 5 behavior tests + axe accessibility test.

### Added — Phase 4 (localization)

- **Locale infrastructure** — `SekarLocaleProvider`, `useSekarLocale`,
  `createSekarLocale`, `resolveMessages` with `en-US` and `id-ID` catalogs and
  deep-merge message overrides. Provider renders a `display: contents` wrapper
  with `data-sekar-locale` and `dir` (auto RTL for `ar`/`he`/`fa`/`ur`/…).
- **Formatting helpers** — `date.formatDate`, `formatDateTime`, `formatTime`,
  `formatRelativeTime`, calendar metadata (`firstDayOfWeek`, months, weekdays,
  `timeFormat`), and `number.formatNumber`, `formatCurrency`, `formatPercent`,
  `formatCompact`.
- **Localized components** — DateInput (month/weekday names, Monday week start
  for `id-ID`, nav labels), TimeInput, Combobox, DataTable, Pagination, Toast,
  RichTextEditor (toolbar + link panel), Dialog, Sheet, Alert, FileUpload,
  Carousel, Charts, Tabs, MetricCard, Spinner, CodeBlock. Component props still
  take precedence over provider messages and catalog defaults.
- **Docs** — new `docs/localization.md`; README theming/localization sections.

### Added — Phase 3 (accessibility & API consistency)

- **Tooltip** works without an explicit `TooltipProvider` (falls back to a local
  provider) while still sharing configuration inside `TooltipProvider`.
- **Tabs** — `orientation` (`horizontal`/`vertical`) with `aria-orientation`,
  safe ARIA ids for values containing spaces/slashes, fallback tab stop when the
  active tab is disabled, `defaultPrevented` click guard, default tablist
  `aria-label`, and `TabsContent forceMount` (hidden + inert when inactive).
- **Checkbox / Switch** — `name`, `value`, `required` support via a hidden input
  (submits only when checked/on) and `aria-required`.
- **Pagination** — renders a labelled `<nav>` landmark, adds `labels`
  (`navigation`/`previous`/`next`), hides ellipses from AT, guards invalid
  `totalPages`.
- **ContentState** — `title`/`description` accept `ReactNode`; loading state
  exposes `role="status"`/`aria-live="polite"`; respects reduced motion.
- **Alert** — `role` defaults to `status` for non-danger variants and `alert`
  for danger, with custom `role` override; larger close hit target.
- **MetricCard** — trend direction is announced to screen readers.
- **NavigationItem** — `asChild` to render router links with matching state;
  dead ternary removed.
- **API consistency** — exported `Card*` prop types, `BadgeVariant`,
  `PaginationLabels`, `SemanticTone`; `Toggle` deprecated in barrel exports;
  `Skeleton` now forwards refs; `data-slot` added to Combobox/DateInput/
  TimeInput/DataTable/Tabs; removed dead `peer-disabled` classes from `Label`;
  Button danger uses the accent text token; Badge variant fallback cleaned up.
- **Tests** — 17 behavior tests + 7 axe tests for overlays, combobox, tabs,
  pagination, alerts, metric/content states.

### Added — Phase 2 (token architecture & theme system)

- **Layered token sources** — `packages/tokens/src/` now splits
  `primitives.tokens.json`, `semantic.tokens.json` (light + dark) and
  `components.tokens.json` (component aliases). `core.tokens.json` was replaced.
- **Dark & system themes** — generated CSS includes `[data-sekar-theme="dark"]`
  and `[data-sekar-theme="system"]` (via `prefers-color-scheme`). All legacy
  `--k-*` light variables keep their names and values.
- **New token groups** — motion durations/easings, focus-ring width/offset,
  disabled opacity, state hover/active/selected colors, raw `--k-palette-*`
  scale, component aliases (`--k-button-*`, `--k-input-*`, `--k-dialog-*`, …).
  Tailwind preset exposes `spacing`, `transitionDuration`,
  `transitionTimingFunction`, `zIndex`, `state` colors and disabled opacity.
- **`SekarProvider` modes** — `mode="light" | "dark" | "system"` (default leaves
  the document mode untouched), `scope="local"` inline-scoped wrapper with
  `display: contents` (SSR-friendly), nested mode composition and restoration,
  dark-aware accent derivation, and new helpers `themeToCssText`,
  `getThemeInitScript`, plus extended `SekarTheme` semantic keys.
- **Token tests** — light/dark key parity, required token groups, and WCAG AA
  contrast checks for key light/dark text pairs. Light `successText` adjusted to
  `#0e7345` to meet AA on `successSoft`.

### Security

- **RichTextEditor sanitization hardened** — `sanitizeRichText` now strips ASCII
  control characters before URL protocol checks, allowlists `http:`/`https:`
  (`mailto:`/`tel:` for links), uses per-tag attribute allowlists, limits
  nesting/node count, and fails closed when `DOMParser` is unavailable.
  Dropped HTML and externally supplied `value`/`defaultValue` are sanitized by
  default (`sanitize={false}` opts out for trusted HTML).
- **RichTextEditor link insertion** — replaced `window.prompt` + raw
  `insertHTML` with an inline accessible link panel that validates URLs and
  escapes anchor text.
- **FileUpload trust boundary** — documented that `accept`/`maxSizeMb` are UX
  validation only and must be re-validated on the server.

### Fixed

- **Overlay stacking** — Select, DropdownMenu, Combobox and popovers now render
  above Dialog/Sheet via new `--k-z-popover` / `--k-z-tooltip` tokens.
- **Dead animations** — Tailwind preset now includes `tailwindcss-animate` so
  dialog/sheet/select/dropdown/tooltip/toast enter/exit animations work, with
  `motion-reduce` guards.
- **SekarProvider** — SSR-safe effect (no `useLayoutEffect` warning), nested
  providers compose and restore in any unmount order, theme serialization
  memoized, `createSekarTheme` no longer lets explicit `undefined` erase
  derived tokens.
- **Accessibility** — Combobox `aria-activedescendant`/listbox wiring; DateInput
  calendar grid with roving tabindex, arrow/Home/End/PageUp/PageDown navigation,
  focus restore, strict ISO parsing, hidden ISO form value; TimeInput labelled
  listboxes with keyboard navigation; Toast pause-on-hover/focus, timer cleanup,
  max stack and live region; Accordion/Collapsible `forceMount` closed content
  is `inert`/`aria-hidden`; Carousel keyboard track, 24px dot targets, rAF
  throttling and reduced-motion scroll; Progress forwards ARIA attributes to the
  progressbar; Charts expose data summaries, keyboard navigation, locale-aware
  totals, and empty donuts render `0`.
- **DataTable** — caption/`aria-label`, `aria-busy`, `defaultPageSize`, selection
  pruning, no mount-time `onSelectionChange`, stable sort/filter columns,
  locale-stable collation, `rowKey` development warning, loading skeleton row
  count uses active page size, controlled search applies when search field is
  hidden, collision-safe filter sentinel.
- **Tokens/build** — `--k-gradient-accent-soft` defined, `space` scale exposed
  to Tailwind preset, duplicate `:root` block removed from `styles.css`,
  `@sekar/*` devDependencies no longer use the `workspace:` protocol for npm
  publish, `packages/ui` build regenerates tokens first, CI asserts build
  artifacts and avoids a duplicate build.
- **Dialog/Sheet** — `closeLabel` and `hideClose` props, 32px close hit target.
- **DropdownMenu** — added `SubTrigger`, `SubContent`, `RadioItem`,
  `CheckboxItem`, `ItemIndicator` exports; shortcuts are `aria-hidden`.
- **New tests** — sanitizer/XSS matrix, provider SSR/nesting, Combobox,
  DateInput, TimeInput, Toast, Charts, disclosure inertness, DataTable and
  FileUpload regressions.

## [1.3.0] — 2026-12-26

Stable release of the 1.3.0 line (supersedes `1.3.0-beta.1`).

### Added

- **DataTable — controlled & server-side data** — `sort` / `onSortChange` /
  `manualSorting`, `page` / `onPageChange` / `pageSize` / `onPageSizeChange` /
  `totalRows` / `manualPagination`, plus `search` / `onSearchChange` and
  `filters` / `onFiltersChange` with `manualFiltering`. Controlled mode leaves
  state ownership to the parent; manual modes render supplied rows without
  re-sorting, re-slicing, or re-filtering locally. Uncontrolled client-side
  behavior remains the default.
- **Testing foundation** — Vitest + `@testing-library/react`,
  `@testing-library/user-event`, and `@testing-library/jest-dom` with jsdom.
- **Automated accessibility tests** — axe-core checks in jsdom for DataTable
  states and representative components.
- **Playwright browser accessibility suite** — real-browser keyboard,
  focus-visibility, responsive, and axe checks against the built package CSS.

### Changed

- **DataTable generic types** — row generic constraint relaxed so both
  `interface` and `type` row definitions work with `DataTable` and column
  renderers infer the row type correctly.
- **DataTable semantics & keyboard access** — native table semantics with
  `scope="col"` headers, sortable headers expose a native `button` with
  `aria-sort`, clickable rows are keyboard activatable without overriding row
  semantics, and selection controls are keyboard operable with per-row
  accessible names.
- **DataTable responsive overflow** — table wrapper scrolls horizontally on
  narrow viewports so trailing columns and controls stay reachable.
- **Keyboard focus visibility** — consistent
  `focus-visible:ring-2 focus-visible:ring-accent-strong` ring with offset on
  `Button`, `Tabs`, `NavigationItem`, `CodeBlock`, and `RichTextEditor`.
- **`FileUpload` keyboard accessibility** — upload control is focusable with
  an accessible name, activatable with Enter/Space and pointer, and disabled
  state blocks keyboard activation and dropped files.
- **Package metadata** — `repository` and `homepage` URLs now point to
  `github.com/sofronzz/sekar-ui` and `sofronzz.github.io/sekar-docs`.

## [1.3.0-beta.1] — 2026-12-26

### Added

- **DataTable — controlled & server-side data** — `sort` / `onSortChange` /
  `manualSorting`, `page` / `onPageChange` / `pageSize` / `onPageSizeChange` /
  `totalRows` / `manualPagination`, plus `search` / `onSearchChange` and
  `filters` / `onFiltersChange` with `manualFiltering`. Controlled mode leaves
  state ownership to the parent; manual modes render supplied rows without
  re-sorting, re-slicing, or re-filtering locally. Uncontrolled client-side
  behavior remains the default.
- **Testing foundation** — Vitest + `@testing-library/react`,
  `@testing-library/user-event`, and `@testing-library/jest-dom` with jsdom.
- **Automated accessibility tests** — axe-core checks in jsdom for DataTable
  states and representative components.
- **Playwright browser accessibility suite** — real-browser keyboard,
  focus-visibility, responsive, and axe checks against the built package CSS.

### Changed

- **DataTable generic types** — row generic constraint relaxed so both
  `interface` and `type` row definitions work with `DataTable` and column
  renderers infer the row type correctly.
- **DataTable semantics & keyboard access** — native table semantics with
  `scope="col"` headers, sortable headers expose a native `button` with
  `aria-sort`, clickable rows are keyboard activatable without overriding row
  semantics, and selection controls are keyboard operable with per-row
  accessible names.
- **DataTable responsive overflow** — table wrapper scrolls horizontally on
  narrow viewports so trailing columns and controls stay reachable.
- **Keyboard focus visibility** — consistent
  `focus-visible:ring-2 focus-visible:ring-accent-strong` ring with offset on
  `Button`, `Tabs`, `NavigationItem`, `CodeBlock`, and `RichTextEditor`.
- **`FileUpload` keyboard accessibility** — upload control is focusable with
  an accessible name, activatable with Enter/Space and pointer, and disabled
  state blocks keyboard activation and dropped files.

## [1.2.0] — 2026-12-16

### Added

- **`Alert`** (`AlertTitle`, `AlertDescription`, `AlertAction`) — unified alert
  with `variant`: `info`, `success`, `warning`, `danger`, compact props
  (`title`, `description`, `action`, `onClose`, `closeLabel`), composable
  children, and optional status icon. **Replaces `InformationAlert` and
  `FeedbackBanner` (both removed).**
- **`Accordion`** (`AccordionItem`, `AccordionTrigger`, `AccordionContent`)
  — dependency-free single/multiple accordion with keyboard navigation and
  controlled/uncontrolled API.
- **`Collapsible`** (`CollapsibleTrigger`, `CollapsibleContent`) —
  controlled/uncontrolled disclosure primitive.
- **`Carousel`** (`CarouselContent`, `CarouselItem`, `CarouselPrevious`,
  `CarouselNext`, `CarouselDots`) — native scroll-snap carousel with looping,
  `controls` mode (`none` | `buttons` | `dots` | `both`), dot indicators, and
  localized labels.
- **`CodeBlock`** — code block with language label, built-in copy button, and
  `panel`/`flat` variants.
- New token `--k-color-border-subtle` (`border-border-subtle` in the Tailwind
  preset).

### Changed

- **`Spinner`** redesigned to match Sekar styling (chunky ink outline ring,
  accent arc, pixel block) with `label` and `tone` (`accent` | `current`) props
  and reduced-motion support.

### Removed

- **Breaking:** `InformationAlert` and `FeedbackBanner` exports removed — use
  `Alert` instead.

## [1.1.0] — 2026-12-15

### Added

- **`RichTextEditor`** — dependency-free rich text editor with toolbar
  (bold, italic, underline, strikethrough, H2/H3, lists, quote, code block,
  link, clear formatting, undo/redo), controlled/uncontrolled API, and
  paste HTML sanitization baseline (`sanitizeRichText`).
- **`FileUpload`** — styled file upload input: dropzone + button, file list
  (name, size, remove), `accept`, `maxSizeMb`, `maxFiles`, controlled /
  uncontrolled, drag & drop, and localizable messages (`formatFileSize`,
  `matchesAccept`).
- **Prose & editor CSS** — `.k-prose` / `.k-editor-content` content styles plus
  wrapper adapters for Quill (`.k-editor-quill`), TinyMCE
  (`.k-editor-tinymce`), and Summernote (`.k-editor-summernote`).
- **Theme accent auto-derivation** — `SekarProvider` / `themeToCssVars` now
  derive `accentStrong`, `accentAlt`, `accentSoft`, `accentHover`,
  `accentText` (contrast-aware), `ring`, and `switchOnBg` from `accent`.
  Added `createSekarTheme`, `deriveAccentTokens`, and color helpers
  (`parseColor`, `toHex`, `mixColor`, `luminance`, `contrastRatio`,
  `contrastText`).
- New theme keys: `accentHover`, `ring`, `switchOnBg`, `switchOffBg`,
  `switchThumb`.
- Updated **`SekarLogo`** to a full-color vector illustration of a Javanese
  woman (sanggul, tusuk konde, melati, batik kawung kebaya).
- New icons: `Bold`, `Italic`, `Underline`, `Strikethrough`, `List`,
  `ListOrdered`, `Quote`, `Code`, `Undo`, `Redo`, `Heading2`, `Heading3`,
  `RemoveFormatting`, `Image`, `Tag`.
- Docs: `docs/rich-text-editor.md` (editor usage + Quill/TinyMCE/Summernote).

## [1.0.2] — 2026-12-15

### Removed

- Laravel Blade adapter (`laravel/`), Laravel docs, and the CSS sync script.
  The repository is now focused solely on the React/JS library.

## [1.0.1] — 2026-12-15

### Changed

- Expanded README into full library documentation (installation, components,
  DataTable example, icons, theming, Tailwind preset, Next.js notes, publish
  instructions).
- Added GitHub Actions publish workflow using npm Trusted Publishing
  (OIDC, provenance) triggered by `v*` tags.

## [1.0.0] — 2026-12-15

Initial open-source release as a **package-first** design system.

### Added

- **`@sofronzz/sekar-ui`** — single public package bundling everything: React
  components, custom icons + `SekarLogo`, design tokens, bundled fonts
  (Fredoka + Plus Jakarta Sans), compiled `styles.css`, and a Tailwind preset.
  Includes `SekarProvider` / `themeToCssVars` for overriding CSS tokens
  (fonts, accent, surfaces, radius, shadow).
- **Design tokens** (`@sekar/tokens`, internal): light-only cream + ink
  palette, single purple accent, 10px radius, hard pop shadows.
- **Surface package** (`@sekar/surface`, internal): base reset/typography,
  panel surfaces (`.k-panel`, `.k-panel-alt`, `.k-panel-inset`), effects.
- **React components** (`@sekar/react`, internal): Button, Badge, Input,
  Textarea, Label, SearchField, Select, Combobox, DateInput, TimeInput,
  Checkbox, Switch, ToggleButton, Card, MetricCard, DataTable (sorting, search,
  filters, selection, pagination, sticky header, loading), Tabs, Timeline,
  DescriptionList, Progress, Pagination, NavigationItem, Spinner, Skeleton,
  Separator, Grid, Dialog, Sheet, DropdownMenu, Tooltip, Toast,
  FeedbackBanner, InformationAlert, ContentState, and chart components.
- **Icon set** (`@sekar/icons`, internal): custom SVG icons including Sekar
  logo.

- **Tests**: Bun tests for provider theming and token→CSS-var conversion.
- **Docs**: README, package README, getting started, tokens, components,
  roadmap, contributing, changelog, and CI workflow.

### Changed

- Pivoted to a package-first repo: the preview/docs website moved out to a
  separate repo/folder; `apps/preview` removed from this repository.
- Rebranded from Karina to Sekar v1 (`@sekar/*` package scope).
- `@sekar/tokens`, `@sekar/surface`, `@sekar/react`, and `@sekar/icons` are now
  private internal packages consumed by the `@sofronzz/sekar-ui` bundle.

### Fixed

- DataTable selection callback no longer loops when `rowKey` is passed inline.
- Timeline connector line spans full height between items.

## [0.0.1] — 2026-12-14

Internal preview build: full preview app (Dashboard, Transactions, Users,
Products, Analytics, Settings, Components gallery, Pages, Mail Templates,
Icons) with hash routing, Indonesian/English i18n, and mock datasets.
