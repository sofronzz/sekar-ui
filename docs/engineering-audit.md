# Sekar UI — Engineering Audit

**Date:** 2026-12-26
**Scope:** `packages/{ui,react,tokens,surface,icons}`, build config, CI/CD, tests (`packages/ui/src`, `packages/ui/tests`), and published artifact. Documentation/preview repo (`sekar-preview`) reviewed separately in §11.
**Baseline version:** `@sofronzz/sekar-ui@1.3.0` (commit `3e8c451`).

This audit is **evidence-based**: every finding cites the file/line that was read or
checked. Items are split into **Confirmed defects** (verified in code) and
**Recommendations** (gaps / trade-offs). Priorities:

- **P0** — security vulnerability or user-visible broken behavior that must ship as a fix.
- **P1** — significant a11y, API, or infrastructure defect; blocks production maturity.
- **P2** — consistency/debt/quality improvement; schedule after P0/P1.

No files were modified by this audit.

---

## 1. Current architecture (as built)

```
sekar-ui (bun workspace, private root)
├── packages/tokens   @sekar/tokens   private — JSON source → CSS vars, typed map, Tailwind preset
├── packages/surface  @sekar/surface  private — base/panel/effects/prose CSS
├── packages/react    @sekar/react    private — React component source (TS, forwardRef)
├── packages/icons    @sekar/icons    private — custom SVG icon set + SekarLogo
└── packages/ui       @sofronzz/sekar-ui — the ONLY published package
```

- `packages/ui/src/index.ts` re-exports `../../react/src/index` and
  `../../icons/src/index` by **relative source path** plus the provider and color helpers.
- Build: root `bun run build` → `packages/tokens/scripts/build.mjs` →
  `bun --filter @sofronzz/sekar-ui build` (`tsup` ESM single entry + `build:css.mjs`).
- Output (`packages/ui/dist`, current size **~652 KB**):
  | Artifact | Size | Notes |
  |---|---:|---|
  | `index.js` | ~198 KB (unminified) | single ESM bundle, 8 external imports, `"use client"` line 1 |
  | `index.d.ts` | ~65 KB | single monolithic declaration file |
  | `styles.css` | ~62 KB | 16 `@font-face`, duplicated `:root`, base/surface/prose/Tailwind utilities |
  | `tailwind-preset.js` | ~5 KB | copy of token preset |
  | `fonts/` | ~312 KB (28 files) | Fredoka woff+woff2 subsets + Plus Jakarta Sans |
- Distribution: ESM-only, `exports` = `.` / `./styles.css` / `./tailwind-preset`.
- Runtime dependencies of the published package: 5 Radix packages, `class-variance-authority`,
  `clsx`, `tailwind-merge` (all correctly kept external in `dist/index.js`).
- Theming: light-only tokens, `SekarProvider` writes `--k-*` to `document.documentElement`,
  `deriveAccentTokens` computes derived accent colors from one primary.
- Testing: Vitest + RTL + jsdom (13 test files), Playwright Chromium (4 spec files + fixture),
  axe-core in jsdom (7 components) and browser (11 fixture scenarios).
- CI: `ci.yml` runs typecheck → test → build → Playwright on PR/push;
  `publish.yml` publishes on `v*` tag with npm provenance after tag/version match.
- Existing `registry.json` files (19 of 40 component dirs) reference a non-existent
  `tokens` registry and are not consumed anywhere.

### Strengths worth preserving

- Radix primitives are used correctly for focus trap / dismiss / roving focus in
  Dialog, Sheet, Select, DropdownMenu, Tooltip.
- `forwardRef` + `displayName` are consistent across nearly all primitives.
- DataTable has strong native table semantics, `scope="col"`, `aria-sort`, keyboard rows,
  generic type tests (`data-table.type-test.tsx`), and server-side mode props.
- `file-upload.tsx` (`messages` placeholders) and `carousel.tsx` (`labels`) establish a good
  localization convention to standardize on.
- `"use client"` exists on most hook/DOM components and on the package entry.
- Preflight is disabled; only a minimal reset is bundled.
- No circular dependencies; all 40 component families are exported and typed.

---

## 2. Confirmed defects

### P0 — Security

#### P0-1 · `sanitizeRichText` URL protocol bypass → XSS
- **File:** `packages/react/src/components/rich-text-editor/rich-text-editor.tsx:115-122`
- **Evidence:** protocol check is only `value.startsWith("javascript:")` on a
  `trim().toLowerCase()` string. Whitespace/control characters inside the scheme
  (`java\tscript:`, `java\nscript:`, `jav&#x09;ascript:`) are not caught; `data:`,
  `vbscript:`, and `file:` are not rejected at all. `SAFE_ATTRS` allows
  `href/src/...` on **every** allowed tag (`:81`).
- **Impact:** exported `sanitizeRichText()` can be bypassed; pasted HTML can execute JS.
- **Fix direction:** parse URL, strip ASCII whitespace/control chars, allowlist
  `http:`, `https:`, `mailto:`, `tel:` for `href`, and `http:`/`https:` only (plus safe
  relative) for `src`; per-tag attribute allowlist; reject `data:` images or gate behind opt-in.

#### P0-2 · Link dialog injects raw HTML into the editor
- **File:** `rich-text-editor.tsx:279-291`
- **Evidence:** `exec("insertHTML", \`<a href="${url.replace(/"/g,"&quot;")}">${url}</a>\`)`
  interpolates user input from `window.prompt`; the anchor **text is not escaped** and the
  URL is not protocol-validated. `createLink` (line 287) receives arbitrary strings too.
- **Impact:** typed/pasted string such as `<img src=x onerror=alert(1)>` or
  `javascript:alert(1)` becomes live DOM in the contentEditable → self-XSS / stored XSS.
- **Fix direction:** validate/allowlist URL protocol, escape text content, build anchor via
  DOM APIs instead of string concatenation, never call `insertHTML` with unsanitized input.

### P0-3 · Sanitizer can be bypassed on load/drop
- **File:** `rich-text-editor.tsx:308-319` (only `onPaste` sanitized; no `onDrop`/`onBeforeInput`),
  `rich-text-editor.tsx:208-214` (`el.innerHTML = html` unsanitized).
- **Impact:** drag-and-drop HTML and externally supplied `value`/`defaultValue` are inserted
  without passing through the sanitizer. Sanitizer is fail-open when `DOMParser` is missing
  (`:93-95` returns raw `html`).
- **Fix direction:** sanitize drop + initial/controlled HTML (or document + opt-in raw mode),
  fail closed instead of returning raw HTML.

### P1 — Security & reliability

- **P1-1** `rich-text-editor.tsx:389-406` vs `:331-334`: `...props` (including `id`,
  `aria-invalid`, `aria-describedby`) spread onto the wrapper `<div>`, not the
  `role="textbox"` editor; form a11y associations are lost.
- **P1-2** `rich-text-editor.tsx:281-291`: `window.prompt` is blocking/not accessible and
  toolbar has no APG keyboard model (`role="toolbar"` at `:337` without arrow-key roving;
  all 16 buttons are in the tab order).
- **P1-3** `rich-text-editor.tsx:99-128`: recursive `clean()` has no depth limit (deep
  nesting DoS on paste); `SAFE_ATTRS` is global across tags.
- **P1-4** `file-upload.tsx:75-89,107-113,163-167`: client-side validation (`accept`,
  `maxSizeMb`) is not a trust boundary but docs do not state server re-validation is required.
- **P1-5** `file-upload.tsx:150-188`: `addFiles` reads stale `files`/`value` closure; two
  additions in one tick can overwrite each other (should use functional update).

### P1 — Accessibility

- **P1-6 · Overlay stacking:** `SelectContent` (`select.tsx:63`), `DropdownMenuContent`
  (`dropdown-menu.tsx:25`) use `--k-z-overlay` (50) while `DialogContent`/`SheetContent`
  use `--k-z-modal` (60) (`dialog.tsx:40`, `sheet.tsx:14`). Select/Dropdown opened inside a
  Dialog render behind it and are unusable.
- **P1-7 · Combobox:** no `aria-activedescendant`/`aria-controls`/listbox `id`
  (`combobox.tsx:131-190`); options are tabbable `<button role="option">` (`:170-186`) so
  focus leaves the input; `ArrowDown` on closed jumps to option 2 (`:111-114`); selection
  moves to placeholder while open (`:143-144`); `active` not clamped when filtered list
  changes (`:76,114,117`); Escape inside Dialog closes both (`:122-125`).
- **P1-8 · DateInput:** calendar is a plain `<button>` grid with no `role`, no arrow-key
  navigation/roving tabindex, no accessible day names (`date-input.tsx:154-178`);
  `aria-current="date"` is used for the *selected* day instead of today (`:164`);
  no focus management/restore (`:54`, `use-outside.ts:19-24`); month change not announced;
  hardcoded `MONTHS`/`WEEKDAYS` (`:192-207`).
- **P1-9 · TimeInput:** 84 buttons in tab order, no roving focus/arrow keys
  (`time-input.tsx:103-137`); column headers `"Hour"`/`"Minute"` are unassociated `<span>`s
  (`:110-112,124-126,159`); no focus management/restore.
- **P1-10 · Toast:** auto-dismiss 4000 ms with no pause on hover/focus (WCAG 2.2.1)
  (`toast.tsx:33-36`); `role="status"` placed on dynamically created node (`:65-72,76`);
  danger variant not assertive; no max count; timer not cleared on unmount/dismiss (`:34-36`);
  context value not memoized (`:44`).
- **P1-11 · Accordion/Collapsible `forceMount`:** closed content remains rendered with
  `gridTemplateRows: 0fr` and no `hidden`/`inert`/`aria-hidden`
  (`accordion.tsx:283-295`, `collapsible.tsx:126-138`) → focusable/readable hidden content.
- **P1-12 · Carousel:** dots are 10×10 px with no hit area (`carousel.tsx:353-365`);
  track has no `tabIndex`/keyboard handler and default `controls="none"` (`:244-259`);
  smooth scrolling ignores `prefers-reduced-motion` (`:157,167,178,192`);
  `update()` sets 4 states per scroll event without rAF (`:104-128`).
- **P1-13 · FileUpload:** dropzone `<div>` clickable but not focusable/role/label
  (`file-upload.tsx:219-233`); input `id` never referenced by a label (`:236,244-246`);
  error text not connected via `aria-describedby`/`aria-invalid` (`:287-295`).
- **P1-14 · Chart:** all tooltips pointer-only, no keyboard focus/tabIndex
  (`chart.tsx:114-127,224-237,...`); `role="img"` hides axis/legend from AT (`:133,243,...`);
  hardcoded mixed-language `aria-label` (`:134,244,354,419,493,613,726`); empty/all-zero
  donut displays `"1"` (`:597,655`); `Math.max(...values)` spread risk (`:70-71,211,...`).
- **P1-15 · Missing `"use client"`:** `switch.tsx:1` and `toggle.tsx:1` use
  `React.useState` without the directive → fail as Next.js App Router Server Components.

### P1 — Architecture, tokens, theming, build

- **P1-16 · Dead animation utilities:** dialog/sheet/select/dropdown/tooltip/toast use
  `animate-in`, `fade-in-0`, `zoom-in-95`, `slide-in-from-*` but the Tailwind preset has no
  animation plugin and `tailwindcss-animate` is not a dependency. `grep animate-in
  packages/ui/dist/styles.css` = 0 → all open/close animations are dead, and no
  `motion-reduce` variants exist.
- **P1-17 · Undefined token in preset:** `packages/tokens/scripts/build.mjs:213` emits
  `gradient-accent-soft: var(--k-gradient-accent-soft)` but `core.tokens.json:90-92` only
  defines `gradient.accent` → `bg-gradient-accent-soft` is invalid CSS.
- **P1-18 · `space` tokens unused/unexposed:** `core.tokens.json:12-21` emits `--k-space-*`
  but the Tailwind preset has no `spacing` key and components use Tailwind defaults; editing
  the token has no effect.
- **P1-19 · `SekarProvider` SSR & scoping:** raw `useLayoutEffect`
  (`provider.tsx:179-197`) warns on SSR and never applies the theme server-side (no
  no-flash SSR path); styles are written to global `document.documentElement`, so nested
  providers clobber each other; cleanup snapshot is not LIFO-safe (`:190-195`);
  `JSON.stringify(theme)` every render (`:177`); `createSekarTheme` lets explicit `undefined`
  overwrite derived values (`:161`).
- **P1-20 · Workspace boundary:** `packages/ui/src/index.ts:3-4` imports
  `../../react/src/index` and `../../icons/src/index` by relative path instead of package
  names, bypassing the `@sekar/*` workspace contracts (`packages/react/package.json:14-19`
  points `main`/`types` at raw TS source).
- **P1-21 · Build coupled to prebuilt tokens:** `packages/ui/package.json:52` `build` does
  not run token generation, but `build-css.mjs:55,82` reads gitignored
  `packages/tokens/dist/*`; building `packages/ui` directly on a clean clone fails.
- **P1-22 · Publish with `workspace:*` devDependencies:** `packages/ui/package.json:78-81`
  uses `workspace:*` while `.github/workflows/publish.yml:46-55` runs `npm publish`
  (npm does not understand the protocol and writes it verbatim into the manifest).
  A stale `sofronzz-sekar-ui-1.1.0.tgz` is also present locally (`packages/ui/`, untracked).
- **P1-23 · P0/P1 verification gap:** `sanitizeRichText` is a public security function with
  zero tests; `SekarProvider` component behavior (apply/cleanup/nested/SSR) has zero tests
  (`provider.test.ts` tests only `themeToCssVars`).
- **P1-24 · React 19 & SSR unproven:** peer range is `react >=18` /
  `react-dom >=18` (`packages/ui/package.json:69-72`) but dev/CI only use React 18.3.1;
  no `renderToString`/hydration test, no assertion that `"use client"` survives in dist.
- **P1-25 · Testing coverage:** only 9 of 40 component families have behavioral tests
  (~22.5%); 31 families have none (DateInput, TimeInput, Combobox, Select, Dialog, Sheet,
  DropdownMenu, Tooltip, Toast, Accordion, Collapsible, Carousel, Chart, Switch, Toggle,
  Pagination, Grid, ...). Axe in jsdom covers 7 families; overlays are untested.
- **P1-26 · Playwright Chromium-only** (`playwright.config.ts:17-22`); no Firefox/WebKit,
  no reduced-motion project, no visual regression, no test consuming the built `dist`
  (browser fixture imports source `packages/ui/src/index`, only CSS comes from dist).
- **P1-27 · No lint/format tooling** anywhere; `eslint-disable` comments exist in
  `provider.tsx:196` and `date-input.tsx:74` without ESLint installed.
- **P1-28 · Preview deploy has no checks:** `sekar-preview/.github/workflows/deploy.yml`
  deploys on push without running `typecheck` or `bun test`.

### P2 — Consistency, API, performance, debt

**Tokens / theming**
- `tokens.css` and `base.css` are identical and both inlined → `:root` block emitted twice
  in `dist/styles.css:168,286` (`build-css.mjs:82-83,100-107`).
- `elevation` group duplicates `pop` values (`core.tokens.json:76-89`); only `pop-*` is used.
- `danger*`/`error*` tokens are identical duplicates (`:123-128`).
- No motion tokens, no focus-ring width/offset tokens, no z-index/lineHeight in preset,
  `bgGradient`/`pixel`/`shadow` not exported to preset.
- Default colors `#fff8ec`/`#1b1530` hardcoded in `color.ts:119,154-159` duplicating tokens.
- `--k-radius-full` = 10px (`core.tokens.json:10`) — affects `rounded-full` utilities
  (Badge, Switch, Progress track) in ways consumers may not expect; document or split.
- `gradient` doc claims "accent/background gradients" but only accent exists.

**Component API**
- Card types (`CardProps`, etc.) and `BadgeVariant` are not exported (`card.tsx`, `badge.tsx:34`).
- Variant vocabulary differs across Badge/Alert/Button/Toast (`danger` vs `error`,
  `neutral` vs `default`); no shared semantic tone type.
- `Checkbox`/`Switch` render `<button>` and omit `name`/`value`/`required`/`form`
  (`switch.tsx:5`, `checkbox.tsx:7`) → not usable with native form submit / RHF `register`.
- `Progress`: `...props` land on wrapper not `role="progressbar"` (`progress.tsx:25,28`).
- `Skeleton`, `DataTable`, `Chart` lack `forwardRef`/rest-props; `data-slot` missing in
  chart/data-table/combobox/date-input/tabs/time-input.
- `button.tsx:22` hardcodes `text-white` for `danger` instead of a token.
- Dead code: `badge.tsx:70,75` redundant variant fallback; `navigation-item.tsx:39`
  identical ternary.
- `Toggle` deprecated alias is not marked deprecated in `index.ts:75`; shares
  `displayName="ToggleButton"`.
- `DropdownMenu` exports `Sub`/`RadioGroup` but not `SubTrigger`/`SubContent`/`RadioItem`/
  `CheckboxItem` (`dropdown-menu.tsx:7-12`); `Dialog`/`Sheet` re-portal inside Content
  making exported `DialogPortal`/`SheetPortal` redundant.
- `Tabs`/`Accordion` build ARIA ids from raw `value` (spaces/slashes break references)
  (`tabs.tsx:125,127`, `accordion.tsx:182`); `TabsContent` returns `null` so non-active
  `aria-controls` dangle; `Accordion` single mode accepts arrays (`accordion.tsx:116-121`).
- `Tooltip` crashes without `TooltipProvider` (Radix); no built-in default provider/guard.
- `Combobox`/`DateInput`/`TimeInput` popovers are `absolute` without portal → clipped by
  overflow-hidden ancestors; `className` applies to wrapper not input.
- `DateInput` module-scope `TODAY` (`:189-190`) is SSR/timezone hydration-sensitive and
  stale across midnight; `parseISO` accepts rollover dates (`:218-224`); form submits
  display format (`:99-105`); `min`/`max` ignored.
- `DataTable` default row key is index (`data-table.tsx:336`) — selection can target the
  wrong row in server/manual modes; selection never pruned on data/filter change (`:435-445`);
  no `caption`/`aria-label` on `<table>` (`:606`), no `aria-busy` while loading (`:659-680`);
  `stickyHeader` is a no-op without `maxHeight` (`:599-604,636`); controlled `pageSize`
  semantics inconsistent (`:318-332`); derived filter options only from loaded page in
  server mode (`:341-355`); `localeCompare` uses runtime locale (`:233`) → potential SSR
  mismatch; `ALL = "__all__"` sentinel can collide (`:193`); no debounce on search (`:501-504`).
- `DataTable`/`Chart` memo cascades: inline `data`/`columns`/`filters` identities re-run all
  sorting/filtering per render; chart geometry recomputed every render and
  `getBoundingClientRect()` on every pointermove (`data-table.tsx:335-404`,
  `chart.tsx:97-116,209-226,...`).
- `use-outside.ts:13-29` re-subscribes document listeners if `onClose` is inline;
  Escape is not captured/stopped so popovers inside modals close both.
- `use-outside.ts:11` ref typed to `HTMLDivElement` (not generic).
- RichTextEditor `onBlur` always fires `onChange` with unchanged HTML (`:400`);
  `document.execCommand` deprecated with no fallback when it returns `false`
  (`:265-296`); `selectionchange` listener per instance unthrottled (`:243-247`);
  no `name`/form integration.

**Localization (hardcoded strings)**
- `chart.tsx:134,244,354,419,493,613,726,592,582`; `pagination.tsx:60,86`;
  `data-table.tsx:263,266,592,736,745,752` (some have `labels` slots, `No data`/`Search…` do not);
  `date-input.tsx:127,136,140,192-207`; `time-input.tsx:104,110,124`;
  `rich-text-editor.tsx:50-73,186,284,339`; `dialog.tsx:47`/`sheet.tsx:68` `aria-label="Close"`;
  `toast.tsx:70,88`; `spinner.tsx:23`; `file-upload.tsx:69-71,94` units/badge.

**Build / infra / deps**
- Single ES module bundle, no subpath exports, no CJS (CJS/Jest consumers fail) — acceptable
  if documented, otherwise add dual build or document ESM-only explicitly.
- `cva()` calls in dist not annotated pure → tree-shaking of variants uncertain.
- Unused deps: `@radix-ui/react-slot` (`ui` + `react`), `@types/bun` (`ui`).
- Identical runtime deps duplicated between `packages/react` and `packages/ui` manifests.
- `registry.json` files stale/incomplete/unused (19 of 40; data-table registry missing
  button/search-field/select/pagination/skeleton/checkbox).
- `"use client"` injection via tsup `onSuccess` is fragile and untested.
- CI runs `bun run build` twice (`ci.yml:19,23` + root `test:browser` build); no Bun cache;
  no dependency review; `.nvmrc` 24 vs `engines >=20` vs publish Node 22 vs
  `npm install -g npm@latest` non-deterministic.
- No coverage config (`vitest.config.ts`), no `publint`/`attw`/bundle-size check.
- `packages/ui/tsconfig.json` does not include `tests/` or `playwright.config.ts`.
- Playwright reporter only `list`; no artifacts uploaded on failure.

---

## 3. Potential risks (not yet defects, but fragile)

| Risk | Location | Trigger |
|---|---|---|
| Escape closes popover **and** parent modal | `use-outside.ts:19-24` | DateInput/TimeInput inside Dialog |
| Hydration mismatch via `new Date()` at module load | `date-input.tsx:189-190` | SSR across midnight / TZ |
| Locale-dependent sort order | `data-table.tsx:233` | SSR vs CSR different locale |
| Stale upload closure overwrite | `file-upload.tsx:150-188` | Drop + pick same tick |
| Selection points at wrong row | `data-table.tsx:336` | Server mode without `rowKey` |
| `Tooltip` runtime throw | `tooltip.tsx:7-9` | Missing `TooltipProvider` |
| Deep recursive sanitizer | `rich-text-editor.tsx:99-128` | Malicious paste depth |
| Nested providers clobber theme | `provider.tsx:181-195` | Two providers / micro-frontend |
| Build fails on clean clone | `build-css.mjs:55,82` | Running `packages/ui` build standalone |
| npm manifest contains `workspace:*` | `packages/ui/package.json:78-81` | Next publish |

---

## 4. Missing capabilities

### Token architecture
- Primitive → semantic → component layering; dark theme; semantic surface/text/border/state
  tokens; motion tokens (duration/easing); focus-ring tokens; spacing exported to preset;
  color scales; interactive state tokens (`hover`, `active`, `disabled`, `selected`).

### Theme system
- `light | dark | system` mode; runtime switching; SSR-safe initialization with no flash;
  nested/scoped themes; predictable cleanup/ref-count; custom font registration; CSS-variable
  contract for dark that stays backward compatible with existing `--k-*`.

### Localization
- Configurable locale (`en-US`, `id-ID`) for dates, numbers, currency, calendar month/week
  names, week start, time format, and component messages; RTL-ready logical properties.

### DataTable
- Column visibility, resizing, ordering, multi-sort, row expansion, sticky/pinned columns,
  optional virtualization, density, footer aggregation, debounced server search, selection
  pruning, accessible caption/aria-busy, per-column filter types.

### Testing & quality
- Coverage reporting + thresholds, SSR/hydration tests, React 18 + 19 matrix, axe for
  overlays, Playwright Firefox/WebKit + reduced-motion + visual regression, package build
  (`dist`) smoke test, `publint` + `attw` + bundle-size reporting, lint/format (Biome or
  ESLint+Prettier), preview-repo CI.

### New components (evaluate after foundation)
- Avatar/AvatarGroup, Breadcrumb, Popover, RadioGroup, Slider, Calendar, DateRangePicker,
  CommandPalette, ContextMenu, HoverCard, Resizable, ScrollArea, TreeView, Menubar.
  Prioritize the ones that unblock real dashboards (Avatar, Breadcrumb, Popover, RadioGroup,
  Slider, Calendar/DateRangePicker) before heavy ones (CommandPalette, TreeView).

### RichTextEditor decision
- **Do not adopt ProseMirror/Tiptap yet.** The current editor has real security defects but
  they are fixable locally. ProseMirror/Tiptap adds ~40–100 KB+ and a new mental model.
  Harden the existing implementation first (P0), add proper tests, and revisit only if
  requirements grow (collaboration, tables, nested lists, undo granularity).

---

## 5. Technical debt inventory

| Item | Type | Priority |
|---|---|---|
| Dead Tailwind animation classes + missing plugin | Defect | P1 |
| `gradient-accent-soft` undefined | Defect | P1 |
| Unused `space` token group | Cleanup | P1 |
| Duplicate `:root` in `styles.css` | Cleanup | P2 |
| Duplicated `elevation`/`pop`, `danger`/`error` | Cleanup | P2 |
| Stale `registry.json` (19 files) | Cleanup | P2 |
| Unused `@radix-ui/react-slot`, `@types/bun` | Cleanup | P2 |
| Duplicated deps in `react` + `ui` manifests | Cleanup | P2 |
| Hardcoded default colors in `color.ts` | Cleanup | P2 |
| Relative cross-package source imports | Architecture | P1 |
| Untested security function + provider | Coverage | P1 |
| React 19 / SSR unverified | Coverage | P1 |
| No lint/format | Tooling | P1 |
| Monolithic bundle/CSS | Perf/architecture | P2 |
| Stale `*.tgz` local artifact | Cleanup | P2 |

---

## 6. Recommended improvement roadmap (summary)

| Phase | Theme | Key outcomes |
|---|---|---|
| 0 | Baseline & safety net | Measure baseline (bundle/CSS/test), add lint/format, add regression tests for confirmed defects |
| 1 | Security & correctness (P0) | Harden sanitizer, link insertion, drop/load sanitization, `use client`, z-index layering |
| 2 | Token & theme architecture | Light/dark/system, SSR-safe no-flash, nested theme, motion/focus/state tokens, fix dead/undefined tokens |
| 3 | Accessibility & API consistency | Fix overlays/combobox/date/time/toast/accordion/collapsible/carousel/file-upload/form controls; export types; shared tone; touch targets; reduced motion |
| 4 | Localization | Locale provider (`en-US`, `id-ID`), Intl formatting, calendar labels/week start, component messages, RTL-ready |
| 5 | DataTable evolution | Column visibility/resize/order, multi-sort, row expansion, sticky columns, server-side polish, optional virtualization, perf |
| 6 | Charts | Accessible data alternatives/keyboard, locale formatting, edge cases, perf |
| 7 | New components | Avatar(+Group), Breadcrumb, Popover, RadioGroup, Slider, Calendar, DateRangePicker, CommandPalette, ... |
| 8 | Quality engineering | Coverage, React 18/19, SSR, Playwright multi-engine, visual regression, bundle analysis, CI/publish hardening |
| 9 | Documentation & preview | Component pages with playground, guides, migration notes (in separate docs repo) |

Detailed tasks, acceptance criteria, and test requirements are in
[`docs/implementation-plan.md`](./implementation-plan.md).

---

## 7. Expected impact

| Area | Impact if P0/P1 resolved |
|---|---|
| Security | Removes confirmed XSS vectors; sanitizer fails closed; upload guidance explicit |
| Accessibility | Overlays usable inside modals; keyboard/SR support for combobox/date/time/charts/toast; no focusable hidden content; compliant touch targets |
| Reliability | SSR/no-flash theming; no build failure on clean clone; no `workspace:*` leak; no dangling ARIA ids; correct form semantics |
| Developer experience | Stable typed exports, shared tones, documented ESM-only, predictable controlled props, lint/format, faster local build |
| Performance | Fix dead animations (visual correctness), reduce render cascades in DataTable/Chart, clear bundle baseline and size reporting |
| Maintainability | Token layering, dark/theme contract, localization centralization, real test coverage, green CI matrix |

---

## 8. Testing requirements derived from findings

1. Sanitizer unit tests (XSS payload matrix: whitespace schemes, `data:`, `vbscript:`,
   event attributes, deep nesting, `DOMParser` undefined) — must fail before fix.
2. RichTextEditor drop/paste/load sanitization and link-dialog escaping tests.
3. Provider tests: SSR-safe render (`renderToString` no warning), apply/restore, nested
   providers, mode `light`/`dark`/`system`, no theme flash contract, `createSekarTheme`
   undefined handling.
4. Overlay stacking test (Select/Dropdown inside Dialog visible/reachable).
5. Combobox/DateInput/TimeInput keyboard + focus + aria tests.
6. Toast timing/live-region/cleanup tests.
7. Accordion/Collapsible `forceMount` hidden-content inertness tests.
8. Form controls (`Checkbox`/`Switch`) `name`/`value` submit tests.
9. Chart accessibility/keyboard + empty-donut tests.
10. DataTable tests for `rowKey` default/selection prune, loading aria-busy, caption,
    column visibility/resize/order/multi-sort/expansion, server mode.
11. Localization tests for `en-US`/`id-ID` formatting and week start.
12. Axe suites covering all overlay/portal components.
13. Playwright: Firefox/WebKit + reduced-motion projects; visual regression baselines;
    built-`dist` smoke test; `"use client"` banner assertion.
14. React 18 and React 19 CI matrix + SSR/hydration smoke test.

---

## 9. Affected files (by workstream)

**Security/RichTextEditor:** `packages/react/src/components/rich-text-editor/rich-text-editor.tsx`,
new `rich-text-editor.test.tsx`.
**FileUpload:** `packages/react/src/components/file-upload/file-upload.tsx`.
**Overlays/z-index/animations:** `dialog/dialog.tsx`, `sheet/sheet.tsx`, `select/select.tsx`,
`dropdown-menu/dropdown-menu.tsx`, `tooltip/tooltip.tsx`, `toast/toast.tsx`,
`packages/tokens/src/core.tokens.json`, `packages/tokens/scripts/build.mjs`,
`packages/ui/scripts/build-css.mjs`.
**Inputs a11y:** `combobox/combobox.tsx`, `date-input/date-input.tsx`,
`time-input/time-input.tsx`, `lib/use-outside.ts`, `switch/switch.tsx`, `toggle/toggle.tsx`,
`checkbox/checkbox.tsx`, `progress/progress.tsx`, `file-upload/file-upload.tsx`.
**Disclosure/carousel:** `accordion/accordion.tsx`, `collapsible/collapsible.tsx`,
`carousel/carousel.tsx`, `tabs/tabs.tsx`.
**Charts/data:** `chart/chart.tsx`, `data-table/data-table.tsx`, `pagination/pagination.tsx`.
**Theme/tokens:** `packages/ui/src/provider.tsx`, `packages/ui/src/color.ts`,
`packages/ui/src/index.ts`, `packages/react/src/index.ts`,
`packages/tokens/src/core.tokens.json`, `packages/tokens/scripts/build.mjs`.
**Build/CI:** `packages/ui/package.json`, `packages/ui/tsup.config.ts`,
`.github/workflows/ci.yml`, `.github/workflows/publish.yml`,
`packages/ui/vitest.config.ts`, `packages/ui/playwright.config.ts`,
`packages/ui/tsconfig.json`, root `package.json`.
**New shared modules:** locale/config context, motion/focus utilities, shared semantic tone
types, theme registry.
**Docs (library repo):** `docs/design-tokens.md`, `docs/components.md`,
`docs/rich-text-editor.md`, `docs/getting-started.md`, `docs/ROADMAP.md`, `README.md`,
`packages/ui/README.md`, `CHANGELOG.md`.
**Docs site (separate repo):** component pages, playground, theming/dark-mode/localization
guides, migration guides.

---

## 10. Confirmed defect vs recommendation summary

| Priority | Confirmed defects | Recommendations |
|---|---|---:|
| P0 | 3 (sanitizer bypass, link injection, drop/load bypass) | 0 |
| P1 | 28 (grouped in §2) | 8 (localization, dark theme, DataTable features, new components, tooling, docs) |
| P2 | 40+ consistency/perf items | 14 |

---

## 11. Documentation / preview repository (`sekar-preview`) notes

The docs application is intentionally a separate repository and is kept out of the
library repo. Observations for its own workstream:

- `package.json:15` pins `@sofronzz/sekar-ui@^1.3.0`; all 155 named imports resolve against
  the published `dist/index.d.ts` (verified). Styles/tailwind-preset subpaths match `exports`.
- `.github/workflows/deploy.yml` deploys on push to `main` / manual dispatch **without**
  running `typecheck` or `bun test` (16 smoke tests in `src/App.smoke.test.tsx` exist but are
  never enforced), and uses `bun-version: latest`.
- `releases:fetch` is run both by the workflow and inside `build` (duplicate GitHub fetch).
- `scripts/sync-sekar-version.mjs` is manual only; no CI check that docs follow the latest
  release.
- `scripts/capture-screenshots.mjs` references a missing `screenshots` npm script and
  launches `channel: "chrome"`.
- Documentation gaps relative to Phase 6 requirements: no interactive playground, no full
  props tables/accessibility notes per component, missing guides (dark mode, localization,
  Vite/Next integration, migration, troubleshooting).

These should be handled in the docs repository after the library foundation phases land,
so the docs can be written against the final API.
