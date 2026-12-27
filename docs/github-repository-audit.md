# GitHub Repository Audit — Sekar UI

Scope: GitHub presentation of `sofronzz/sekar-ui` (core library) and
`sofronzz/sekar-docs` (documentation website).

Baseline inspected:

- `sekar-ui` at `ccc07a4` (tag `v1.4.1`, published `@sofronzz/sekar-ui@1.4.1`).
- `sekar-preview` (remote `sofronzz/sekar-docs`) with uncommitted work on top of
  `d2e9e80`.
- GitHub metadata via `gh repo view` on both repositories.

This document covers presentation and repository-level content only. API,
docs content, and website findings live in
[`documentation-audit.md`](documentation-audit.md).

---

## 1. GitHub repository metadata

### 1.1 `sofronzz/sekar-ui`

Current state:

| Field | Current | Assessment |
| --- | --- | --- |
| Description | `React admin dashboard UI library with components, icons, design tokens, and compiled CSS.` | Accurate but flat; does not signal "opinionated", theming, or the distinctive visual identity |
| Homepage URL | *(empty)* | Broken discovery path — the docs site exists |
| Topics | 12: `admin-dashboard`, `component-library`, `dashboard`, `design-system`, `icons`, `npm-package`, `radix-ui`, `react`, `react-ui`, `tailwindcss`, `typescript`, `ui-library` | Good, relevant set |
| License | MIT | Correct |
| Social preview | Not verifiable from CLI; likely unset | Should use a real 1200×630 image |

Recommendations (**confirmed gaps**):

1. Update description (change: `gh repo edit`):
   > Sekar UI — an opinionated React UI library for building distinctive admin
   > dashboards with ready-to-use components, design tokens, and theming.

   This matches the product positioning, adds the differentiator ("opinionated",
   "distinctive", "theming"), and stays within verified capabilities (theming +
   tokens + components are all shipped and documented).
2. Set homepage URL: `https://sofronzz.github.io/sekar-docs/`.
3. Topics: existing 12 are sufficient. Optional additions if desired:
   `react-components`, `dark-mode`, `accessibility`. Not required and should
   not be padded.
4. Social preview image (manual, via GitHub repo Settings): upload an image
   composed from real assets, e.g. the existing badge logo
   `docs/logo/sekar-wanita-jawa-badge.png` plus a real dashboard screenshot
   from `sekar-preview/docs/screenshots/dashboard.png`. Target 1200×630.
   No fake product imagery.

### 1.2 `sofronzz/sekar-docs`

Current state:

| Field | Current | Assessment |
| --- | --- | --- |
| Description | *(empty)* | Confirmed gap |
| Homepage URL | *(empty)* | Confirmed gap |
| Topics | `null` | Confirmed gap |
| License | `null` (no `LICENSE` file in repo) | Confirmed gap |
| README.md | Missing | Confirmed gap |
| Social preview | Unknown | Recommended |

Recommendations:

1. Description: `Documentation & interactive preview website for Sekar UI.`
2. Homepage URL: `https://sofronzz.github.io/sekar-docs/`.
3. Topics: `sekar-ui`, `documentation`, `react`, `vite`, `design-system`.
4. Add `README.md` (new file) covering: purpose, relationship to `sekar-ui`,
   local development (`bun install`, `bun run dev`), test/typecheck/build
   commands, deployment via GitHub Pages, generated files (`src/generated/`),
   contributor note that it consumes the published npm package.
5. Add `LICENSE` (MIT, same as `sekar-ui`) and set repository license.
6. Optional: set the same social preview image.

---

## 2. README.md (root, `sekar-ui`)

Current: 527 lines. It reads more like a condensed API reference than a
product entry point. Verified issues:

### 2.1 Confirmed inaccuracies (must fix)

1. **Wrong hook import** — `README.md:236`:
   ```tsx
   import { useState } from "@sofronzz/sekar-ui";
   ```
   `useState` is not exported by the library. Must be `from "react"`.
   Same defect exists in `docs/rich-text-editor.md:21` (tracked in
   `documentation-audit.md`). This is a documentation bug, not a library bug.
2. **Outdated `TooltipProvider` requirement** — `README.md:175`:
   `| Tooltip | Requires TooltipProvider at app root |`
   The component now works standalone or inside a shared `TooltipProvider`
   (verified in `docs/components.md:128` and component source). README must
   match.
3. **Icon count understated** — `README.md:61` says "50+ hand-tuned SVG icons".
   Actual: 68 icons + `SekarLogo` (69 exported icon symbols). "60+" or "68" is
   accurate and consistent with the docs website.
4. **Incomplete package exports table** — `README.md:128-132` lists only `.`,
   `/styles.css`, and `/tailwind-preset`. `packages/ui/package.json` also
   exports `/tokens.css`, `/base.css`, `/utilities.css`, and `/package.json`.
   The `.` entry omits several public utilities (`SekarLocaleProvider`,
   `useSekarLocale`, `getThemeInitScript`, `themeToCssText`,
   `createSekarTheme`, `deriveAccentTokens`, `sanitizeRichText`).
5. **Stale release tag example** — `README.md:507` uses
   `git tag v1.3.0`. Should reflect the actual release flow
   (`v1.4.1` style, tag-driven publish workflow).
6. **Missing overlay provider nuance** — the README component table should
   state that `ToastProvider` is required for `useToast`, while
   `TooltipProvider` is optional.

### 2.2 Structural gaps (improvement, per requested README shape)

Current section order: Features → Installation → Quick start → Components →
DataTable → Rich Text Editor → Icons → Theming → Tailwind preset → Next.js →
Visual language → Repository structure → Development → Documentation →
License.

Missing or weak:

- No **"What is Sekar UI?"** / short product description block separate from
  the hero paragraph.
- No **"Design philosophy"** section (the visual identity is currently only
  described in "Visual language" near the bottom; the cream/ink/purple,
  10px radius, hard pop shadow identity should appear early).
- No **"Why Sekar UI?"** differentiator section.
- No **screenshots / visual showcase** — the README contains only the logo.
  Real screenshots exist in `sekar-preview/docs/screenshots/`:
  `dashboard.png`, `components.png`, `analytics.png`, `transactions.png`,
  `products.png`, `users.png`, `cms-posts.png`, `cms-editor.png`,
  `theme-playground.png`, `mail-welcome.png`, `transaction-detail.png`.
  Recommendation: copy 3–4 selected real screenshots into
  `sekar-ui/docs/screenshots/` and embed them with relative paths. Do not use
  placeholder or generated UI mockups.
- No **Contributing** section (only a link in the Documentation list). Add a
  short section linking `CONTRIBUTING.md`.
- The Components section is an exhaustive per-component table (lines 132–183).
  The user's desired README is a product introduction, not a full API reference.
  Recommendation: replace the long table with a **component-category overview**
  (counts + categories) and link to `docs/components.md` and the docs website
  for the per-component list. Keep DataTable and RichTextEditor as short
  showcase examples, not full API tables.
- "Documentation" section exists as a link list — keep, but it should be
  reachable from the TOC and placed before Repository structure/Development.
- TOC lists all current anchors and they are valid; if structure changes, the
  TOC must be regenerated to match. (No broken links exist today; verified with
  a fenced-code-aware link/anchor check across README, `packages/ui/README.md`,
  `CONTRIBUTING.md`, and `docs/`: **0 broken internal links/anchors**.)

### 2.3 Claim accuracy

- **"Accessible"** bullet (`README.md:65`) is worded as "semantic markup, ARIA
  labels, keyboard navigation, and visible focus states". This is acceptable and
  matches implemented behavior (axe/browser test suites exist). Do **not**
  upgrade this to a WCAG certification claim; the docs website explicitly avoids
  formal WCAG conformance claims.
- No unsupported claims were found in the feature list. Roadmap items
  ("Alternate component level accent presets") are not presented as shipped.
- The README "New components (Phase 7)" phrasing is **not** in README, only in
  `docs/components.md` (tracked separately).

### 2.4 README as product introduction — proposed outline

Matches the requested structure while keeping it lean:

1. Hero block: logo, name, one-line positioning, badge row (npm version,
   downloads, license, React peer range, docs — 5 badges max).
2. Short product description (what it is + docs/demo/npm/GitHub links).
3. What is Sekar UI?
4. Design philosophy (cream + ink, purple accent, 10px radius, pop shadows,
   Fredoka + Plus Jakarta Sans).
5. Why Sekar UI? (single package, tokens + theming, custom icons, DataTable +
   charts, accessibility + tests).
6. Visual showcase (3–4 real screenshots).
7. Main features (concise bullets).
8. Installation.
9. Quick start.
10. Package exports (corrected, complete).
11. Component overview (categories + links, not exhaustive table).
12. Theming overview (brief; link to docs).
13. Next.js integration.
14. Documentation links.
15. Repository structure.
16. Development (with current script list and `v1.4.1` release example).
17. Contributing.
18. License.

Accepted scope: do not move the full API reference into README.

---

## 3. Package README (`packages/ui/README.md`)

Current: 223 lines. Strong for npm discovery. Verified:

- Includes install, usage, theming (CSS vars + `SekarProvider`), dark/system
  modes, SSR/no-flash, Tailwind, CSS entry points, localization, packaging &
  quality, notes, license.
- Includes the same incorrect `useState` import? **No** — verified: the package
  README does not contain the `useState` bug. It also correctly describes
  multi-engine browser tests.
- Duplicates some root README content (theming options, CSS entry points). This
  is acceptable because npm consumers do not see the root README, but the
  package README should remain the "npm quick start + theming" view and link to
  the root docs for depth.

Recommendations:

1. Add a short **overlay providers** note: `ToastProvider` is required for
   `useToast`; `TooltipProvider` is optional.
2. Add a short **Component overview** link (or category list) so npm readers can
   discover what is included without opening the root README.
3. Ensure the dark/system mode section stays synchronized with the root README
   and website (single-source facts: modes, provider props, SSR helper names).
4. No restructuring required; keep it focused.

---

## 4. Other repository files

| File | State | Recommendation |
| --- | --- | --- |
| `CONTRIBUTING.md` | Accurate for structure, but setup/checklist is thin and still says browser tests need Chromium only | Update setup to mention `bun run verify`, `test:coverage`, `check:dist`, `check:consumer`, `size:check`, `check:pack`; mention multi-engine Playwright; expand PR checklist to match CI |
| `CHANGELOG.md` | Latest `1.4.1` present | Keep; ensure release notes format stays consistent |
| `LICENSE` | MIT present | Keep |
| `docs/**` | See documentation audit | — |
| `.github/workflows/ci.yml`, `publish.yml` | Present | Out of scope for this presentation audit; note publish is tag-driven |
| `SECURITY.md` | Missing | Optional (P2). For a UI library with a sanitizing RichTextEditor and URL validation, a short responsible-disclosure note is useful |
| `CODE_OF_CONDUCT.md` | Missing | Optional (P2) |
| `.github/ISSUE_TEMPLATE/`, `PULL_REQUEST_TEMPLATE.md` | Missing | Optional (P2); helpful once external contributors arrive |

No changes to repository file layout are recommended. The existing structure
(`packages/*` + `docs/`) is clear and matches the package-first model.

---

## 5. Summary — confirmed defects vs recommendations

### Confirmed defects (P0/P1)

- `README.md:236` invalid `useState` import.
- `README.md:175` incorrect `TooltipProvider` requirement.
- `README.md:61` icon count inconsistent with shipped icons.
- `README.md:128-132` package exports table incomplete.
- `README.md:507` stale tag example.
- `sekar-docs` repository has no description, homepage, topics, license, or
  README.

### Recommendations (not defects)

- Update repository description/homepage; add social preview.
- Restructure root README into a product introduction with real screenshots.
- Trim the exhaustive component table in README to a category overview with
  links.
- Add Contributing section.
- Optional maintainer hygiene files (`SECURITY.md`, issue templates).

All recommended changes are documentation/presentation only. No library
functionality change is needed to satisfy them.
