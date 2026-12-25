# Changelog

All notable changes to Sekar are documented here.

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
