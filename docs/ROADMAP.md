# Sekar UI — Roadmap

## Done

- [x] Sekar branding, package scope `@sekar/*`, version 1.0.0
- [x] Design tokens (light only, cream + ink, single purple accent, 10px radius, pop shadows)
- [x] Surface package (base, panels, effects)
- [x] React component library + custom icon set (incl. Sekar logo)
- [x] Single public package `@sofronzz/sekar-ui` (components + icons + tokens + bundled fonts + compiled CSS + Tailwind preset)
- [x] Runtime theming via `SekarProvider` and CSS variable overrides (incl. fonts)
- [x] Package-first repo: preview/docs site split into a separate repo/folder
- [x] Docs/preview website (separate repo) consuming the published `@sofronzz/sekar-ui` — live at [sofronzz.github.io/sekar-docs](https://sofronzz.github.io/sekar-docs/)
- [x] Publish `@sofronzz/sekar-ui` to npm (1.2.0) with tag-driven release automation (`.github/workflows/publish.yml`)
- [x] Test infrastructure: Vitest + React Testing Library, axe-core accessibility tests, Playwright browser tests, and CI workflow
- [x] Keyboard accessibility and visible focus states across interactive components
- [x] Layered token architecture (primitives → semantic → components) with light/dark/system modes
- [x] Library-level localization (`en-US` / `id-ID`, Intl formatting, component messages, RTL dir)
- [x] DataTable evolution: multi-sort, column visibility/ordering/resizing, row expansion, sticky columns, optional virtualization
- [x] Charts improvement: accessible summaries, keyboard inspection, locale formatting, axis thinning, tooltip clamping, memoized geometry
- [x] New components (Phase 7): Avatar/AvatarGroup, Breadcrumb, RadioGroup, Slider, Popover, HoverCard, ScrollArea, ContextMenu, Menubar, DateCalendar, DateRangePicker, CommandPalette, Resizable, TreeView
- [x] Quality engineering (Phase 8): coverage thresholds, SSR + hydration tests, open-overlay axe tests, tree-shaking fix, dist/consumer/pack/size checks, multi-engine + reduced-motion + visual browser tests, CI matrix (Node 20/22, React 18/19), hardened publish workflow

## Next

- [ ] Visual regression testing
- [ ] Alternate component level accent presets
