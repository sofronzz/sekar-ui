# Documentation Audit — Sekar UI (library repository + docs website)

Scope:

- `sekar-ui`: `README.md`, `packages/ui/README.md`, `CONTRIBUTING.md`,
  `CHANGELOG.md`, `docs/**`.
- `sekar-preview` (remote `sofronzz/sekar-docs`): landing page, docs routes,
  content, localization, index metadata, generated API data.

Authority for API behavior: `packages/ui` source and `dist/index.d.ts`
(exported TypeScript declarations). Authority for released capabilities:
`CHANGELOG.md` + git tags + npm versions. Baseline: `@sofronzz/sekar-ui@1.4.1`.

Method notes:

- Link/anchor verification used a Markdown parser that ignores fenced code
  blocks. Earlier naive scanning reported false positives from `# bun` comments
  inside code fences; with the correct parser there are **0 broken internal
  links/anchors** across `README.md`, `packages/ui/README.md`, `CONTRIBUTING.md`,
  and `docs/*.md`.
- Component/icon/token counts were measured from the built package:
  409 exported symbols, 54 documented components in the website registry,
  68 icons + `SekarLogo`, 171 unique `--k-*` variables in `dist/tokens.css`.
- Website tests: `bun run typecheck` passes; `bun test` 58 pass / 6 files
  (including product experience and component docs tests). `bun run build` was
  previously verified green; re-validate after implementation.

---

## 1. Library repository — document inventory

### A. Essential — keep and update

| Document | Purpose | Status |
| --- | --- | --- |
| `README.md` | Product entry point (GitHub) | Needs restructure + fixes (see GitHub audit) |
| `packages/ui/README.md` | npm package landing | Good; minor additions |
| `CONTRIBUTING.md` | Contributor onboarding | Needs setup/checklist refresh |
| `CHANGELOG.md` | Release history | Current (`1.4.1`) |
| `docs/getting-started.md` | Consumer + contributor setup | Command table outdated/missing scripts |
| `docs/components.md` | Component capabilities reference | One outdated heading + provider note |
| `docs/design-tokens.md` | Token architecture | Accurate; verify anchor link only |
| `docs/localization.md` | en-US/id-ID, Intl, RTL | Current |
| `docs/rich-text-editor.md` | RichTextEditor usage + security | One bad import |
| `docs/browser-testing.md` | Playwright setup/scenarios | Outdated (Chromium-only claims) |
| `docs/quality.md` | Quality gates / scripts | Current |
| `docs/ROADMAP.md` | Done / Next | One item marked undone that shipped |

### B. Internal development references — preserve as-is

| Document | Purpose | Note |
| --- | --- | --- |
| `docs/engineering-audit.md` | Historical P0–P8 architecture audit | Do not edit; includes superseded `core.tokens.json` references and phase terminology |
| `docs/implementation-plan.md` | Historical implementation plan | Do not edit |

### C. Duplicate / consolidation candidates

No aggressive consolidation is recommended. The root README, package README,
and website intentionally serve different audiences (GitHub discovery, npm
discovery, full docs). The only duplication to reduce is the exhaustive
component table in root `README.md`, which belongs in `docs/components.md` and
the website (keep links in README).

No document is recommended for deletion. No document is referenced by removed
files; all existing references resolve.

---

## 2. Confirmed documentation defects in `sekar-ui`

| # | File / location | Defect | Fix |
| --- | --- | --- | --- |
| 1 | `README.md:236` | `import { useState } from "@sofronzz/sekar-ui"` | `from "react"` |
| 2 | `docs/rich-text-editor.md:21` | Same invalid `useState` import | `from "react"` |
| 3 | `README.md:175` | "Requires `TooltipProvider` at app root" | Works standalone; `TooltipProvider` optional |
| 4 | `README.md:61` | "50+ hand-tuned SVG icons" | 68 icons + `SekarLogo` ("60+"/"68") |
| 5 | `README.md:128-132` | Exports table omits `/tokens.css`, `/base.css`, `/utilities.css`, `/package.json` and several public utilities | Complete the table |
| 6 | `README.md:507` | `git tag v1.3.0` example | Use current release format (`v1.4.1`) |
| 7 | `docs/components.md:77` | Heading `## New components (Phase 7)` — internal phase label in user-facing docs | Rename to a capability category (e.g. "Additional inputs, overlays & navigation") and keep the content; optionally fold into existing categories |
| 8 | `docs/components.md:131-132` | Says overlay components require `ToastProvider`, `TooltipProvider` at app root | `ToastProvider` required for `useToast`; `TooltipProvider` optional |
| 9 | `docs/browser-testing.md:3,11,15,19,31,55` | Describes Chromium-only, installs only Chromium, states "Chromium only (no Firefox/WebKit matrix yet)" | Update: Chromium + Firefox + WebKit + `chromium-reduced-motion`; install all browsers (`playwright install chromium firefox webkit`); mention visual regression baselines |
| 10 | `docs/browser-testing.md:48` | Scenario list omits `phase7` | Add `phase7` (and note reduced-motion project) |
| 11 | `docs/getting-started.md:44` | `test:browser` described as "(Chromium)" | Multi-engine; mention all browsers |
| 12 | `docs/getting-started.md` command table | Missing `test:coverage`, `check:dist`, `check:consumer`, `size:check`, `check:pack`, `verify` | Add rows consistent with root `package.json` |
| 13 | `docs/ROADMAP.md:25` | `- [ ] Visual regression testing` under Next | Already shipped (Phase 8); move to Done |
| 14 | `CONTRIBUTING.md:24` | "browser tests require the Playwright Chromium binary" | Update to all engines + CI matrix |
| 15 | `CONTRIBUTING.md` setup + checklist | Setup only `bun install`; checklist minimal | Add `bun run verify` and the check scripts; expand checklist to match CI |

Verified non-issues (do not "fix"):

- `docs/design-tokens.md:109` link `../packages/ui/README.md#theming` resolves:
  `packages/ui/README.md` has `## Theming`.
- README TOC anchors currently all resolve.
- RichTextEditor `sanitize` default is `true` and docs state it correctly;
  server-side re-sanitization guidance is present.
- Theme modes (`light | dark | system`), provider props, SSR helper names, and
  `data-sekar-theme` are documented consistently in package README and
  `docs/design-tokens.md`.
- DataTable feature list in `docs/components.md` matches the implemented props.

---

## 3. Website (`sekar-preview` / `sekar-docs`) audit

### 3.1 Repository-level

- **No `README.md`** at repository root (confirmed).
- **No `LICENSE`** file (confirmed); GitHub metadata license is `null`.
- Uncommitted working tree contains the previous product-experience
  improvements: new landing sections (`DesignPhilosophy`, `Differentiators`,
  `UseCases`, `DeveloperExperience`, `OpenSource`, `FinalCta`), removal of
  `DocsTeaser`, `Donate`, `Features`, `PreviewGallery`, new
  `docs/product-experience-audit.md`, `docs/product-content-review.md`,
  `docs/product-experience-plan.md`, `public/robots.txt`, `public/sitemap.xml`,
  and `src/site/productExperience.test.tsx`. These are real, tested changes and
  must be preserved.
- `docs/` in this repo also holds the three product-experience audit documents;
  they are internal references and should be kept.

### 3.2 Content accuracy (confirmed defects)

1. **`src/site/content.ts:402`** (EN line 403):
   > "Every component has a live preview, code example, props playground,
   > accessibility notes, and responsive behavior."

   The props playground exists for **13 component ids only**:
   `button`, `badge`, `alert`, `input`, `textarea`, `checkbox`, `switch`,
   `toggle-button`, `spinner`, `progress`, `avatar`, `radio-group`, `slider`
   (`src/site/docs/ComponentPlayground.tsx` `CONFIGS`). Every other component
   shows the "interactive playground not available yet" message
   (`content.ts:2002-2004`). This is a contradiction within the same content
   file. Fix wording in both `id` and `en` to say that components include a
   live preview and API reference, and that a growing set has an interactive
   props playground.

2. **`src/site/content.ts:1599`** (EN counterpart):
   > "All components forward `className` and native HTML attributes; use `cn()`
   > to merge classes safely."

   Not universally true: layout/composite components (`Grid`, `DataTable`,
   `RichTextEditor`, charts, some primitives with `Omit<>` props) do not spread
   every native attribute. Fix to "Components forward `className`; many also
   forward standard HTML attributes" and keep the `cn()` advice.

3. **`index.html:90-91`** JSON-LD:
   - `"softwareVersion": "1.4.1"` is hardcoded. It matches the current release
     but will drift on the next release. Note as maintainability risk (fix
     options: build-time replace from `package.json`/releases snapshot, or a
     documented checklist item; HashRouter/static HTML means no runtime
     fetch).
   - Description says "50+ components, 60+ custom SVG icons". Both are accurate
     as lower bounds (54 documented components, 68 icons) and acceptable;
     keep consistent with landing copy.

### 3.3 Navigation, routes, i18n

- Routes verified in `App.tsx`: `/`, `/docs`, `/docs/components`,
  `/docs/components/:componentId`, `/docs/releases`, `/docs/:sectionId`,
  `/preview/*`. All footer/sidebar links resolve to defined sections.
- `DOC_SECTIONS` = 14 sections: `getting-started`, `tokens`, `theming`, `icons`,
  `rich-text-editor`, `datatable`, `nextjs`, `vite`, `dark-mode`,
  `localization`, `accessibility`, `composition`, `migration`,
  `troubleshooting`.
- Component detail pages embed: live preview, install/import snippet,
  copy-ready code, playground (or fallback message), variants/sizes/states,
  generated API props table, accessibility notes, responsive behavior.
- Localization: `i18n.tsx` has 854 defined keys, 738 used, **0 missing keys**,
  116 defined-but-unused keys (mostly dashboard/demo strings and legacy copy).
  Not user-impacting; optional cleanup (do not delete without confirming demo
  usage).
- `DocsHome.tsx`: `guideIcons` map only covers `tokens`, `theming`, `icons`,
  `rich-text-editor`, `datatable`, `nextjs`; newer guides fall back to
  `FileText`. Cosmetic improvement, not a defect.
- `DocsHome.tsx` hardcodes token count `"170+"` (actual 171) and
  `ICON_COUNT = "60+"` (actual 68). Both are accurate lower bounds.
- SEO: `public/robots.txt`, `public/sitemap.xml`, `public/.nojekyll`,
  canonical/OG URLs absolute, `og-image.png` present. Sitemap contains a single
  URL due to HashRouter; this is an architectural limitation, not a defect for
  the current deployment. Documented as a known limitation.

### 3.4 Docs website coverage vs requested page anatomy

Component detail pages cover requested items 1–10 (live preview, install/import,
copy-ready code, API reference, props table, variants, sizes, states,
accessibility notes, responsive behavior). The **interactive playground** item
remains partial (13/54 components) — worth prioritizing a few more high-traffic
components (e.g. `data-table` is not a props-toy candidate; `select`, `tabs`,
`accordion`, `tooltip`, `pagination` are more suitable).

Guides requested in Phase 6 exist: getting started, installation, Next.js,
Vite, theming, dark mode, localization, accessibility, composition, migration,
troubleshooting. No missing guide page was found.

---

## 4. Cross-repository consistency

| Fact | sekar-ui docs | sekar-ui README/package README | sekar-docs site | Status |
| --- | --- | --- | --- | --- |
| Theme modes `light/dark/system` | design-tokens | yes | yes | Consistent |
| `SekarProvider` props (`theme`, `mode`, `scope`) | packages README | yes | yes | Consistent |
| SSR no-flash helper names | design-tokens / package README | yes | yes | Consistent |
| Localization `en-US`/`id-ID` | localization | mention | yes (full) | Consistent |
| Tooltip provider requirement | components.md says optional; components.md note says required | README says required | — | **Inconsistent within sekar-ui** |
| Icon count | — | "50+" | "60+" | **Inconsistent** |
| Component count | docs/components lists all | README table exhaustive | 50+ | Acceptable bounds, README needs trim |
| Playground availability | — | — | overclaims "every component" | **Defect** |
| Browser test engines | quality.md multi-engine; browser-testing.md Chromium-only | package README multi-engine | — | **Inconsistent within sekar-ui** |
| Release version | CHANGELOG 1.4.1 | v1.3.0 example | JSON-LD 1.4.1 | **Inconsistent example** |

---

## 5. Real library issues surfaced by documentation

No blocking library defect was found during this audit. The `useState` import is
a documentation error (the hook is intentionally not exported). `inert`
React 19 compatibility was already fixed in `67c7027` and is beyond
documentation scope.

One design-level risk worth noting without changing behavior now:
`index.html` JSON-LD `softwareVersion` is manually maintained, so documentation
metadata can drift from npm releases. This is a documentation
process/maintainability risk, not a runtime bug.

---

## 6. Validation performed for this audit

- Markdown link/anchor check with fenced-code-aware parser: **0 broken
  links/anchors** in `sekar-ui` docs.
- Inspected `packages/ui/package.json` exports and `dist/index.d.ts`-derived
  API via website generator (`src/generated/component-api.json`: 155
  components/types, 115 interfaces, 5 variant sets).
- Inspected `sekar-ui/package.json` scripts against docs command tables.
- Inspected Playwright projects/config and CI scripts.
- Inspected `sekar-preview` routes, `content.ts` claims, `i18n.tsx` usage,
  `ComponentPlayground.tsx` config ids, `index.html` metadata.
- Confirmed `sekar-preview` working tree preserves prior product-experience
  changes; nothing reverted.

No source files were modified during this audit.
