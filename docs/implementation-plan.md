# Sekar UI — Implementation Plan

**Companion to:** [`docs/engineering-audit.md`](./engineering-audit.md)
**Goal:** Evolve `@sofronzz/sekar-ui` into a reliable, accessible, customizable, and
maintainable design system while preserving the Sekar visual identity (cream + ink,
purple accent, 10px radius, hard pop shadows, Fredoka/Plus Jakarta Sans).

**Execution mode:** one phase at a time. Each phase ends with
`bun run typecheck && bun run test && bun run build` (plus `bun run test:browser` when
browser behavior changes). No phase should begin before the previous phase's validation is green.

**Backward compatibility rule:** existing `--k-*` CSS variables, exported component names,
and current prop contracts stay valid unless a phase explicitly lists a breaking change with
a migration path.

---

## Phase 0 — Baseline, safety net, and tooling

### 0.1 Measure baseline (no code changes)
- **Objective:** Record current metrics before any change so later phases can prove
  no regressions.
- **Approach:** Capture `packages/ui/dist` sizes (`index.js`, `index.d.ts`, `styles.css`,
  `tailwind-preset.js`, `fonts/`), Vitest test count, and a consumer bundle-size baseline
  (a tiny app importing `Button` + `DataTable`).
- **Files:** new `docs/metrics.md` (or section in audit), throwaway build measurement.
- **Acceptance criteria:** Baseline numbers committed in docs; commands documented.
- **Tests:** none (measurement only).

### 0.2 Add lint + format
- **Objective:** Catch dead code and style drift (currently no linter exists).
- **Approach:** Add Biome (single tool, fast, zero config heavy) at repo root:
  `biome.json`, root scripts `lint`, `format:check`; run in CI before typecheck.
  Start with recommended rules; don't auto-rewrite src in the same PR to keep diff small.
- **Files:** root `package.json`, new `biome.json`, `.github/workflows/ci.yml`.
- **Acceptance criteria:** `bun run lint` passes on current code or findings are fixed in
  focused follow-up commits; CI enforces it.
- **Breaking changes:** none (dev-only).

### 0.3 Add regression tests for confirmed defects (red first)
- **Objective:** Lock in the P0/P1 bug list from the audit before fixing them.
- **Approach:** Add failing tests only for defects that can be tested without new APIs:
  sanitizer matrix, provider behavior, overlay z-index ordering, `Switch`/`Toggle`
  `"use client"` presence check (static), toast timer cleanup, accordion `forceMount`
  hidden content, date/time focus restoration.
- **Files:** new tests under `packages/ui/src/`; `packages/ui/src/test-setup.ts` if needed.
- **Acceptance criteria:** Tests fail for the documented reasons.
- **Tests required:** as above.

---

## Phase 1 — Security & correctness (P0)

**Dependencies:** Phase 0.

### 1.1 Harden `sanitizeRichText`
- **Objective:** Eliminate confirmed XSS vectors and make sanitization fail closed.
- **Approach:**
  - Normalize URL before protocol check: strip ASCII control chars/whitespace
    (`\u0000-\u0020`, `\u007f`) then lowercase; allowlist `http:`, `https:`, `mailto:`,
    `tel:` for `href`; allow `http:`, `https:` and safe relative URLs for `src`; reject
    `data:`/`vbscript:`/`javascript:`/`file:` unless an explicit opt-in prop is provided.
  - Per-tag attribute allowlist instead of global `SAFE_ATTRS`
    (`A`: href/title/target/rel; `IMG`: src/alt/title; `TH`/`TD`: colspan/rowspan; etc.).
  - Remove `target` unless `_blank` and force `rel="noopener noreferrer"`.
  - Cap recursion depth (e.g. 100) and node count; fail closed (return empty string) when
    `DOMParser` is unavailable or input exceeds limits.
  - Keep function signature `sanitizeRichText(html: string): string` compatible.
- **Files:** `packages/react/src/components/rich-text-editor/rich-text-editor.tsx`.
- **Acceptance criteria:** All P0 payload tests pass; no legitimate formatting lost in
  existing usage (bold/italic/lists/Tables/links survive);
  `grep` shows no leftover `startsWith("javascript:")`-only check.
- **Tests:** new `sanitizeRichText` unit suite (hex/whitespace/control char schemes, mixed
  case, `data:`, `vbscript:`, event attributes, unknown tags unwrapped, deep nesting,
  DOMParser undefined).
- **Breaking changes:** none public (behavior becomes stricter/safer — document in CHANGELOG).

### 1.2 Fix link insertion path
- **Objective:** Remove raw-HTML injection from the link toolbar action.
- **Approach:** Validate/allowlist URL protocol; escape anchor text; build the `<a>` node
  via DOM APIs (`document.createElement`, `setAttribute`) and insert with Range/selection
  instead of `exec("insertHTML", string)`. If selection exists, pass sanitized URL to
  `createLink` only after validation. Keep `window.prompt` for now (replacing with an
  accessible popover is part of Phase 3) but validate its return.
- **Files:** `rich-text-editor.tsx`.
- **Acceptance criteria:** Typing `<img ...>` or `javascript:` into the prompt cannot
  create executable markup; normal link creation still works.
- **Tests:** unit/interaction test for link dialog with malicious input; DOM assertion.
- **Breaking changes:** none.

### 1.3 Sanitize drop and externally loaded HTML
- **Objective:** Close sanitizer bypass on `onDrop` and initial/controlled HTML.
- **Approach:** Add `onDrop` handler that prevents default, reads `text/html` / `text/plain`
  from `dataTransfer`, sanitizes, and inserts. Sanitize `value`/`defaultValue` before
  `el.innerHTML = ...` (or add `sanitize={false}` opt-in for trusted content, default true).
  Fail closed when sanitizer returns empty for dangerous input — document behavior.
- **Files:** `rich-text-editor.tsx`, `docs/rich-text-editor.md`.
- **Acceptance criteria:** Dropped HTML is sanitized; unsafe controlled value is neutralized;
  trusted-content escape hatch documented.
- **Tests:** drop sanitization test, controlled unsafe HTML test, opt-out test.
- **Breaking changes:** consumers passing unsanitized HTML will see it sanitized now;
  note in CHANGELOG with `sanitize={false}` escape hatch.

### 1.4 Add `"use client"` and fix overlay z-index layering
- **Objective:** Make Switch/Toggle safe in Next.js App Router; make Select/Dropdown usable
  inside Dialog/Sheet.
- **Approach:**
  - Add `"use client"` to `switch.tsx`, `toggle.tsx` (and audit every hook component with a
    script/check in CI).
  - Introduce explicit layer tokens (or reuse existing `overlay`/`modal` correctly):
    dropdown/select/tooltip portal layers must be above modal content. Add tokens
    `--k-z-popover` (e.g. 65) and `--k-z-tooltip` (e.g. 68), keep `--k-z-modal` 60,
    `--k-z-toast` 70; update `select.tsx:63`, `dropdown-menu.tsx:25`, `tooltip.tsx:22`,
    `dialog.tsx`, `sheet.tsx` to use tokens.
- **Files:** `switch.tsx`, `toggle.tsx`, `select.tsx`, `dropdown-menu.tsx`, `tooltip.tsx`,
  `dialog.tsx`, `sheet.tsx`, `core.tokens.json`, `tokens/scripts/build.mjs`.
- **Acceptance criteria:** Select/Dropdown opened from inside a Dialog are visible and
  keyboard operable; no `"use client"`-missing hook components.
- **Tests:** jsdom/Playwright overlay stacking test; static source check for `"use client"`.
- **Breaking changes:** none.

### 1.5 FileUpload correctness & trust boundary
- **Objective:** Fix stale-closure bug and document server validation.
- **Approach:** Use functional state updates in `addFiles`; respect `maxFiles` with
  `multiple=false`; add `onError` callback and connect error text with
  `aria-describedby`/`aria-invalid`; state clearly in docs/JSDoc that client validation is
  UX only and server must re-validate type/size.
- **Files:** `file-upload.tsx`, `docs/components.md`.
- **Acceptance criteria:** Two rapid additions do not lose files; a11y error association works;
  docs contain trust-boundary note.
- **Tests:** concurrent add test, error association test.
- **Breaking changes:** none.

---

## Phase 2 — Token architecture & theme system

**Dependencies:** Phase 1 (z-index tokens introduced here can already land in 1.4).

### 2.1 Restructure token source
- **Objective:** Primitive → semantic → component tokens with light/dark and complete scales,
  while keeping all existing `--k-*` variables.
- **Approach:**
  - Split `packages/tokens/src/` into `primitives.tokens.json`, `semantic.tokens.json`
    (with `light` and `dark` palettes), and optional `components.tokens.json`
    (component-level aliases: button, input, dialog, dataTable...).
  - Build script emits:
    - `:root` / `[data-sekar-theme="light"]` with current light values (unchanged names).
    - `[data-sekar-theme="dark"]` and `@media (prefers-color-scheme: dark)` under
      `[data-sekar-theme="system"]`.
    - Keep `packages/tokens/src/core.tokens.json` as a compatibility shim or migrate and
      document the new files.
  - Add token groups: `motion` (`duration-fast/base/slow`, `easing-standard/out/spring`),
    `focusRing` (`width`, `offset`, `color` alias), `state` (hover/active/disabled/selected
    semantic colors), and expose `spacing` in Tailwind preset. Add missing colors used in
    preset (`bgGradient`, `pixel`, `shadow`) or remove dangling entries.
  - Fix `gradient-accent-soft` (define token or remove preset entry).
  - Deduplicate: make `elevation` alias `pop` (single source) and `danger*`/`error*` alias
    one another in the generator rather than duplicating raw values.
  - Emit only one `:root` block into `styles.css` (remove duplicated `base.css`/`tokens.css`
    inlining).
  - Replace hardcoded `#fff8ec`/`#1b1530` defaults in `color.ts` with values generated from
    tokens (or a generated TS constants module).
- **Files:** `packages/tokens/src/**`, `packages/tokens/scripts/build.mjs`,
  `packages/ui/scripts/build-css.mjs`, `packages/ui/src/color.ts`, `docs/design-tokens.md`.
- **Acceptance criteria:** Existing light-theme rendering byte-equivalent for components;
  dark theme variables resolve for all semantic tokens; `grep` shows no undefined var in
  preset; `styles.css` has a single `:root`; `--k-space-*` either consumed via Tailwind or
  documented.
- **Tests:** token build snapshot test (generated CSS contains expected groups);
  contrast tests for dark palette key pairs.
- **Breaking changes:** none if all legacy variable names remain. New dark tokens are
  additive.

### 2.2 Dark mode, system mode, SSR-safe theming
- **Objective:** Improve `SekarProvider` without breaking current consumers.
- **Approach:**
  - Extend `SekarProvider` props: `mode?: "light" | "dark" | "system"` (default `light` to
    preserve existing behavior) and `defaultMode`; set `data-sekar-theme` on the target
    element; listen to `matchMedia("(prefers-color-scheme: dark)")` for `system`.
  - SSR-safe: use `useIsomorphicLayoutEffect` (`useEffect` on server), and document the
    no-flash pattern: emit `data-sekar-theme` + CSS vars in the document head from the
    server (provide a tiny `themeScript`/`getThemeCssVars` helper).
  - Scoping: optional `scope?: "document" | "local"` (default document for backward compat)
    or a wrapper element that sets vars locally for nested themes; fix cleanup with a
    ref-count/stack so unmount order cannot leak the wrong values.
  - Memoize theme serialization (`useMemo` on theme reference + stable key order);
    fix `createSekarTheme` to ignore explicit `undefined`.
  - Keep `SekarTheme` keys and `themeToCssVars` output backward compatible; add
    `mode`-aware palette generation (`createSekarTheme({ accent, mode })`).
- **Files:** `packages/ui/src/provider.tsx`, `packages/ui/src/color.ts`,
  `packages/ui/src/index.ts`, tests, `packages/ui/README.md`, docs theming/dark mode.
- **Acceptance criteria:** `renderToString(<SekarProvider theme={...}>)` produces no
  `useLayoutEffect` warning; switching modes updates tokens; nested providers restore
  correctly; `createSekarTheme` deterministic.
- **Tests:** render provider, unmount restore, nested/out-of-order unmount, `system` mode
  matchMedia mock, SSR warning guard, `createSekarTheme` undefined handling.
- **Breaking changes:** none (default `mode="light"` keeps current behavior); document the
  new SSR no-flash pattern.

---

## Phase 3 — Accessibility & component API consistency

**Dependencies:** Phase 1 (z-index), Phase 2 (motion/focus/state tokens).

### 3.1 Overlay family
- **Objective:** Fix dead animations, localize close labels, improve touch targets, complete
  API.
- **Approach:**
  - Add `tailwindcss-animate` to the Tailwind preset build (or emit equivalent keyframes in
    the token/surface CSS) and add `motion-reduce:animate-none` where needed.
  - `DialogContent`/`SheetContent`: add `closeLabel?: string` (default `"Close"`), optional
    `hideClose`, resize close button hit area to ≥24px (ideally 32px), respect `side` for
    sheet close placement, and stop double-portaling or make exported portal meaningful.
  - `DropdownMenu`: export `DropdownMenuSubTrigger`, `DropdownMenuSubContent`,
    `DropdownMenuRadioItem`, `DropdownMenuCheckboxItem`; mark `DropdownMenuShortcut`
    `aria-hidden`.
  - `Tooltip`: ensure `<Tooltip>` works with or without a manual provider (either wrap the
    library `Tooltip` in a default `TooltipProvider` or clearly throw a dev warning with
    usage guidance); export arrow if desired.
  - `Toast`: pause timer on hover/focus, clear timers on dismiss/unmount, cap stack
    (`maxToasts`), memoize context value, use a persistent live region (`role="status"` on
    container/created ahead), use `role="alert"`/`aria-live="assertive"` for danger,
    `messages`/`labels` props for hardcoded strings, enlarge dismiss target.
  - `Select`: document/provide labeling guidance; optionally expose scroll buttons.
- **Files:** `dialog/dialog.tsx`, `sheet/sheet.tsx`, `dropdown-menu/dropdown-menu.tsx`,
  `tooltip/tooltip.tsx`, `toast/toast.tsx`, `select/select.tsx`, `tailwind` preset build.
- **Acceptance criteria:** Overlays animate correctly in built `styles.css` with reduced-motion
  respected; axe passes for all overlay states; close labels localizable; toast timing
  pausable/clean.
- **Tests:** axe for dialog/sheet/dropdown/select/tooltip/toast; toast timer cleanup/focus
  pause; dropdown sub/radio exports; reduced-motion browser project.
- **Breaking changes:** none; new optional props only.

### 3.2 Form controls & inputs
- **Objective:** Bring Combobox, DateInput, TimeInput, Checkbox, Switch to a consistent,
  accessible baseline.
- **Approach:**
  - Box/Combobox: implement `aria-activedescendant` + listbox `id` + `aria-controls`;
    options non-tabbable (`tabIndex={-1}`), keep focus in input; fix first-option
    highlight on open; clamp active index; preserve selected value display; Escape
    `stopPropagation`; add `onBlur`/close on outside; support `name`, `aria-invalid`,
    `aria-describedby`, `aria-labelledby`; portal option list (or document clipping).
  - DateInput: implement APG calendar grid (roving tabindex, arrow/Home/End/PageUp/PageDown,
    `aria-selected`/`aria-current="date"` for today only, accessible day labels with
    month/year); announce month change (live region); focus management on open/close and
    Escape; portal popover or document; localizable labels; fix module-scope `TODAY`;
    strict ISO parsing; submit ISO value via hidden input; honor min/max; reposition on
    resize/scroll.
  - TimeInput: same focus management, keyboard navigation with roving tabs, associated
    column labels (`role="group"` + `aria-labelledby`), localizable labels, error state for
    invalid value, `aria-controls`.
  - Checkbox/Switch: add `name`, `value`, `required` support (hidden input or documented
    native form integration) without breaking `onCheckedChange`.
  - `use-outside.ts`: store `onClose` in ref, support Escape capture/topmost so nested
    popovers don't close parent modal, optionally restore focus.
  - `Progress`: move ARIA attrs to the `role="progressbar"` element + `aria-valuetext`.
  - `Label`/Input: fix `peer-disabled` dead classes (add `peer` to controls or remove).
- **Files:** `combobox/combobox.tsx`, `date-input/date-input.tsx`,
  `time-input/time-input.tsx`, `checkbox/checkbox.tsx`, `switch/switch.tsx`,
  `progress/progress.tsx`, `label/label.tsx`, `input/input.tsx`, `textarea/textarea.tsx`,
  `search-field/search-field.tsx`, `lib/use-outside.ts`.
- **Acceptance criteria:** Keyboard-only operation of combobox/date/time; axe passes;
  form submission carries values; focus returns to trigger on close.
- **Tests:** keyboard/focus/aria unit tests + Playwright keyboard scenarios for each input;
  axe coverage.
- **Breaking changes:** none planned; date submit format change documented (hidden ISO field
  keeps display input).

### 3.3 Disclosure, carousel, tabs, layout, feedback
- **Objective:** Fix hidden focusable content, dangling ARIA ids, touch targets, shared
  conventions.
- **Approach:**
  - Accordion/Collapsible: when closed (including `forceMount`), apply `hidden`/`inert`
    and `aria-hidden`; keep ids stable even when closed; sanitize/encode id from `value`
    using a safe hash; enforce single mode types; optional heading wrapper for accordion
    triggers; align `ref`/rest-props node.
  - Tabs: safe ids (encode/hash), keep panels mounted when needed (`forceMount` prop) or
    document unmount behavior, handle disabled-active tab focusability, add vertical
    orientation support, consistent `defaultPrevented` handling, default `aria-label`.
  - Carousel: enlarge dot hit area (≥24px via padding/pseudo-element), add keyboard support
    on track/controls, respect `prefers-reduced-motion` (disable smooth scroll), throttle
    scroll updates with `requestAnimationFrame`, accessible name defaults/props, slide
    labels.
  - Progress/Pagination/ContentState/MetricCard/Alert: add `labels` props with defaults,
    `<nav aria-label>` in Pagination, `aria-hidden` ellipsis, `React.ReactNode` titles in
    ContentState, consistent live/role semantics for feedback, metric trend direction
    accessible text.
  - Export named types (`CardProps`, `CardHeaderProps`, ..., `BadgeVariant`) and shared
    semantic tone type; unify `danger`/`error` mapping.
  - Add `forwardRef`/rest props/`data-slot` to Skeleton, DataTable, Chart, Combobox,
    DateInput, Tabs, TimeInput.
  - Mark `Toggle` alias deprecated in barrel exports; remove dead ternaries; use token for
    Button danger text color; document or fix `--k-radius-full`.
- **Files:** `accordion/accordion.tsx`, `collapsible/collapsible.tsx`, `tabs/tabs.tsx`,
  `carousel/carousel.tsx`, `progress/progress.tsx`, `pagination/pagination.tsx`,
  `content-state/content-state.tsx`, `metric-card/metric-card.tsx`, `alert/alert.tsx`,
  `card/card.tsx`, `badge/badge.tsx`, `skeleton/skeleton.tsx`, `button/button.tsx`,
  `toggle/toggle.tsx`, `navigation-item/navigation-item.tsx`, `packages/react/src/index.ts`.
- **Acceptance criteria:** No focusable content in collapsed regions; ids valid for arbitrary
  values; touch targets ≥24px; axe green; named types exported.
- **Tests:** accordion/collapsible/tabs/carousel keyboard + axe + hidden-content
  inertness; id-safety tests; component export type checks.
- **Breaking changes:** none; additive props, stricter hidden behavior.

---

## Phase 4 — Localization architecture

**Dependencies:** Phase 2 (theme provider pattern), Phase 3 (component message props).

### 4.1 Locale infrastructure
- **Objective:** One scalable localization layer for `en-US` and `id-ID`.
- **Approach:** Create `packages/react/src/localization/` (or `packages/ui`):
  - `SekarLocaleProvider` / `useLocale()` with config: `locale: "en-US" | "id-ID"`,
    fallback/messages override, `dir?: "ltr" | "rtl"`.
  - `Intl` helpers: `formatDate`, `formatDateTime`, `formatNumber`, `formatCurrency`,
    `formatRelativeTime`, weekday/month names, first day of week, time format (12h/24h).
  - Message catalogs (`en-US.ts`, `id-ID.ts`) covering all component strings; component
    props (`labels`/`messages`) take precedence over provider, provider over defaults.
  - Add `dir`-aware styling where needed (logical properties / `ms-`/`me-` utilities).
  - Keep default behavior identical when no provider is used (English).
- **Files:** new localization module, `packages/react/src/index.ts`,
  `packages/ui/src/index.ts`, tests, docs.
- **Acceptance criteria:** All hardcoded strings from audit §2 P2 localization list are
  routed through catalogs; switching locale changes formatting/labels;
  `id-ID` week start (Monday) and date formats correct.
- **Tests:** unit tests for each formatter (exact Intl expected output per runtime),
  provider override precedence, component snapshot/label tests.

### 4.2 Migrate components to localization
- **Objective:** Remove hardcoded English in components.
- **Approach:** Update DataTable (empty/search/row labels), Pagination, Chart (aria labels,
  total/compact numbers), DateInput/TimeInput (month/day/hour/minute, picker labels),
  RichTextEditor toolbar labels, Dialog/Sheet close, Toast, Spinner, FileUpload units.
- **Files:** all components listed in audit localization section.
- **Acceptance criteria:** No user-facing hardcoded string remains outside catalog defaults
  (allow English default fallback values).
- **Tests:** label override tests per component; locale switch test.
- **Breaking changes:** none — defaults remain the same English text.

---

## Phase 5 — DataTable evolution

**Dependencies:** Phase 3 (API conventions/a11y), Phase 4 (labels).

1. **Correctness & a11y quick wins:** require/warn `rowKey` when `selectable`; prune
   selection on data/filter change and avoid mount callback; `caption`/`aria-label` prop;
   `aria-busy` while loading; loading skeleton count uses active page size; fix
   `stickyHeader` without `maxHeight`; escape/encode ids; controlled `pageSize` semantics
   with `defaultPageSize`; fix `ALL` sentinel collision; locale-stable collation; debounce
   option for server search; derived options guidance in server mode.
2. **Performance:** memoize column map, sort/filter/slice based on stable primitives;
   avoid `columns.find` in row×filter loop; row-level memoization; document consumer
   `useMemo` expectations; benchmark large dataset (e.g. 5k rows).
3. **Column visibility:** `columnVisibility`/`defaultColumnVisibility`/`onColumnVisibilityChange`,
   header menu/toolbar toggle, accessible labels.
4. **Column resizing:** draggable header handle with keyboard alternative, min/max width,
   controlled/uncontrolled, persisted callback.
5. **Column ordering:** drag-and-drop header reorder with keyboard alternative
   (Ctrl/Cmd+Arrow or menu Move left/right), controlled/uncontrolled order state.
6. **Multi-sort:** extend `DataTableSort` to support ordered array (`sorts` prop) while
   keeping the current single `sort` API backward compatible; shift-click to add sort,
   indicator numbering.
7. **Row expansion:** `renderExpandedRow`, `expandedRowKeys`/`onExpandedChange`, expand
   toggle with `aria-expanded`.
8. **Sticky columns:** `sticky` flag per column (left/right pin), offset calculation,
   works with horizontal overflow.
9. **Optional virtualization:** evaluate a dependency-free windowing approach behind a
   `virtualized` prop with `overscan`; keep DOM table semantics; document limitations
   (sticky header/columns interaction). Add dependency only if pure implementation proves
   insufficient, with bundle-size justification.
10. **Server-side polish:** document manual mode requirements, controlled filter values,
    pagination totals, loading/error states.
- **Files:** `data-table/data-table.tsx`, related tests, docs.
- **Acceptance criteria:** Every feature has controlled + uncontrolled behavior (where
  applicable), works in server/manual modes, passes axe and keyboard browser tests.
- **Tests:** unit tests per feature, type-test additions for new generics, browser
  keyboard/focus + axe scenarios, large-data performance smoke.
- **Breaking changes:** none — new props additive; `DataTableSort` union extended.

---

## Phase 6 — Charts improvement

**Dependencies:** Phase 4 (locale/formatting).

- **Objective:** Accessible and robust charts.
- **Approach:** Add accessible summary (`figure`/`figcaption` + hidden data table or
  keyboard-navigable points), `ariaLabel`/`title` props, locale number/date formatting,
  fix all-zero donut rendering, guard `Math.max` spread with reduce, memoize geometry,
  throttle pointer rect reads, reset hover on data change, clamp tooltip position, thin
  axis labels, fix misleading donut cursor/legend affordance, add `data-slot` and rest props.
- **Files:** `chart/chart.tsx`.
- **Acceptance criteria:** Keyboard can inspect values; screen reader gets meaningful
  summary; empty data renders safely; no per-move layout thrash regression.
- **Tests:** new chart test suite (render, empty, keyboard, axe), perf sanity.
- **Breaking changes:** none.

---

## Phase 7 — New components (prioritized)

**Dependencies:** Phase 2–4 foundations (tokens, provider, localization, a11y conventions).

Order by value and reuse:
1. **Avatar + AvatarGroup** — image fallback initials, alt text, group overflow.
2. **Breadcrumb** — `<nav aria-label>`, separators `aria-hidden`, current page
   `aria-current="page"`, `asChild`/router link support.
3. **RadioGroup** — prefer `@radix-ui/react-radio-group`; keyboard roving, form support.
4. **Slider** — prefer `@radix-ui/react-slider`; single/range thumbs, output/aria.
5. **Popover** — `@radix-ui/react-popover`; portal/layer tokens, arrow.
6. **Calendar** — accessible month grid (reuse DateInput grid logic), locale-aware;
   shared foundation for DateRangePicker.
7. **DateRangePicker** — two calendars, range selection, keyboard, locale.
8. **CommandPalette** — dialog + filterable list with keyboard navigation, shortcut hints;
   reuse Dialog/Combobox patterns; no new heavy dependency.
9. **ContextMenu** — `@radix-ui/react-context-menu`.
10. **HoverCard** — `@radix-ui/react-hover-card`; touch fallback/keyboard focus.
11. **ScrollArea** — `@radix-ui/react-scroll-area` or CSS with keyboard scroll.
12. **Resizable** — dependency-free pointer/keyboard splitter or Radix primitive.
13. **Menubar** — `@radix-ui/react-menubar`.
14. **TreeView** — APG tree pattern, roving tabindex, expand/collapse; highest complexity,
    schedule last.

For each:
- Follow `packages/react/src/components/<name>/<name>.tsx`, `"use client"` if hooks/DOM,
  `forwardRef` + `displayName`, `data-slot`, rest props, tokens, localization, controlled +
  uncontrolled where meaningful.
- Export through `packages/react/src/index.ts` → `@sofronzz/sekar-ui`.
- Unit + axe tests, browser keyboard/focus tests, docs page.
- Dependency justification recorded in PR (Radix preferred for complex patterns).
- **Breaking changes:** none (new exports only).

---

## Phase 8 — Quality engineering

**Dependencies:** ongoing, can start after Phase 1.

### 8.1 Testing infrastructure
- **Objective:** Make quality measurable and enforced.
- **Approach:**
  - Add `@vitest/coverage-v8` with thresholds (start at current baseline, ratchet per
    phase); script `test:coverage`.
  - Add SSR smoke tests (`renderToString`/`hydrateRoot`), `"use client"` banner assertion
    on built `dist`, and a consumer package build smoke test against `dist`.
  - Expand axe tests to all components including portal overlays.
  - Add Playwright projects: `chromium`, `firefox`, `webkit`, and `reduced-motion`
    (new context option); add visual regression baselines for key components.
  - Add React 18 + React 19 CI matrix (via dependency overrides in a dedicated job or
    separate test install) and Node 20/22.
- **Files:** `vitest.config.ts`, `test-setup.ts`, test files, `playwright.config.ts`,
  CI workflow, new consumer fixture.
- **Acceptance criteria:** CI runs typecheck, lint, test (with coverage), build, browser
  tests (multi-engine), a11y, and reports artifacts on failure.
- **Breaking changes:** none.

### 8.2 Performance & packaging checks
- **Objective:** Guard bundle/CSS size and package correctness.
- **Approach:** Add `size-limit` (or custom script) reporting `index.js`,
  `styles.css`, consumer tree-shaken import (`Button` only) and `DataTable`; add `publint`
  and `@arethetypeswrong/cli` (`attw --pack`) in CI; add `knip` or manual audit to catch
  unused deps; remove `@radix-ui/react-slot` if still unused; clean duplicated deps and
  stale `*.tgz`/`test-results` locally; consider splitting `styles.css` into
  `tokens.css`, `base.css`, `utilities.css` with `styles.css` as the combined entry (keep
  backward compat); document ESM-only or add CJS if justified.
- **Files:** root/package scripts, CI, `packages/ui/package.json`, `build-css.mjs`.
- **Acceptance criteria:** CI fails on pack/type-resolution issues and on unexpected size
  regressions beyond thresholds.
- **Breaking changes:** potential removal of unused deps (patch); CSS split additive with
  combined entry preserved.

### 8.3 CI/CD & publish hardening
- **Objective:** Safe, fast, deterministic pipeline.
- **Approach:** Cache Bun dependencies; avoid double build; align Node version
  (`.nvmrc`, engines, publish Node); add dependency review/audit; publish: protected
  environment, verify tag commit on `main`, run `npm pack --dry-run` + `publint`/`attw`
  before publish, use `bun publish` or strip `workspace:*` devDeps so published manifest is
  clean; add `concurrency`; upload Playwright artifacts.
- **Files:** `.github/workflows/ci.yml`, `publish.yml`, root `package.json`, `.nvmrc`.
- **Acceptance criteria:** CI green with caching; publish dry-run manifest has no
  `workspace:*`; publish requires approval environment.
- **Breaking changes:** release process documentation update.

---

## Phase 9 — Documentation improvements (docs repo)

**Dependencies:** Phases 2–8 API lands first.

- Update the separate `sekar-docs`/preview repository (do not mix app changes into the
  library repo unless a library export requires it):
  - Component page template: live preview, import example, copy-ready examples, API/props
    table generated from types, variants, sizes, states, accessibility notes, responsive
    behavior.
  - Interactive playground (variant/size/prop controls, state preview, code generation).
  - Guides: getting started, installation, Next.js (App Router/SSR), Vite, theming, dark
    mode, localization, accessibility, composition, migration guides, troubleshooting.
  - Keep docs synced with published version; add `typecheck` + `bun test` to deploy
    workflow; pin Bun; remove duplicate release fetch.
  - Library repo docs: update `design-tokens.md` (new token architecture/dark), `components.md`
    (new props/components), `rich-text-editor.md` (sanitization behavior/opt-out), README
    theming/SSR no-flash, CHANGELOG per phase, ROADMAP.

---

## Cross-phase validation checklist

Every phase must run and pass:
```sh
bun run typecheck
bun run test
bun run build
bun run test:browser   # when interactive/DOM behavior changes
bun run lint           # after Phase 0.2
```
Report actual output; do not claim success without executing. Add a final report per
phase: completed items, modified files, architectural decisions, test results, remaining
issues, breaking changes, next recommended phase.

---

## Priority matrix (value vs effort)

| Priority | Tasks | Rationale |
|---|---|---|
| P0 (now) | 1.1–1.5 | Security correctness, broken overlay behavior, build/publish safety |
| P1 (next) | 2.1–2.2, 3.1–3.3, 4.1–4.2 | Token/dark/theme foundation, a11y/API consistency, localization |
| P1 (infra) | 8.1, 8.3, 0.2 | Tests, CI, lint — prevents regressions while evolving |
| P2 | 5, 6, 7, 8.2, 9 | DataTable features, chart polish, new components, packaging/perf, docs |

**Recommended first execution slice:** Phase 0 → Phase 1 (all P0s) → Phase 2 (tokens +
theme) → Phase 3 (a11y/API) → Phase 4 (localization), with Phase 8.1/8.3 running
incrementally from Phase 1.
