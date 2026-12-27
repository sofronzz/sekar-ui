# Documentation & Presentation Improvement Plan

Companion to [`github-repository-audit.md`](github-repository-audit.md) and
[`documentation-audit.md`](documentation-audit.md).

This plan is documentation/presentation only. It does not change library
functionality. Implementation proceeds in the order below; each task lists
files, dependencies, acceptance criteria, validation, and breaking-change
assessment.

Repositories:

- `sekar-ui` — core library (root repo). Remote `sofronzz/sekar-ui`.
- `sekar-preview` — docs website (remote `sofronzz/sekar-docs`).

Validation commands:

- `sekar-ui`: `bun run typecheck`, `bun run test`, `bun run build`.
- `sekar-preview`: `bun run typecheck`, `bun test`, `bun run build`.

---

## Phase A — Core repository presentation (P0)

### A1. Fix confirmed README defects

- **Objective:** remove incorrect and inconsistent statements.
- **Files:** `sekar-ui/README.md`
- **Changes:**
  - `import { useState } from "react"` (RichTextEditor example).
  - Tooltip row: "works standalone; shared `TooltipProvider` optional".
  - Icon count: 68 icons + `SekarLogo`.
  - Package exports table: include `.`, `/styles.css`, `/tokens.css`,
    `/base.css`, `/utilities.css`, `/tailwind-preset`, `/package.json`;
    mention public utilities (`SekarProvider`, `themeToCssVars`, `themeToCssText`,
    `getThemeInitScript`, `createSekarTheme`, `deriveAccentTokens`,
    `SekarLocaleProvider`, `useSekarLocale`, `sanitizeRichText`, `cn`).
  - Release example: `v1.4.1` style.
  - Toast/Tooltip provider nuance.
- **Dependencies:** none.
- **Acceptance:** every code snippet imports hooks from `react`; export table
  matches `packages/ui/package.json`; no claim contradicts `docs/components.md`.
- **Tests:** Markdown link/anchor check; manual snippet review against source.
- **Breaking change:** no (docs only).

### A2. Restructure root README as product introduction

- **Objective:** make README a clear product entry point; keep it concise.
- **Files:** `sekar-ui/README.md`, new `sekar-ui/docs/screenshots/*.png`
  (copied real screenshots), possibly `sekar-ui/README.md` TOC.
- **Changes (structure):**
  1. Hero (logo, name, one-line positioning, max 5 badges).
  2. Short description + docs/demo/npm/GitHub links.
  3. What is Sekar UI?
  4. Design philosophy.
  5. Why Sekar UI?
  6. Visual showcase (dashboard, components, theme-playground from
     `sekar-preview/docs/screenshots/`).
  7. Main features.
  8. Installation.
  9. Quick start.
  10. Package exports (from A1).
  11. Component overview (category summary + links to `docs/components.md` and
      website; replace exhaustive per-component table).
  12. Theming overview (brief + link).
  13. Next.js integration.
  14. Documentation links.
  15. Repository structure.
  16. Development (current scripts + release example).
  17. Contributing (link `CONTRIBUTING.md`).
  18. License.
- **Dependencies:** A1.
- **Acceptance:** TOC anchors resolve; all screenshots are real files committed
  in this repo; DataTable/RichTextEditor remain concise examples; no unreleased
  feature described as shipped; no WCAG certification claim.
- **Tests:** fenced-aware Markdown link/anchor check; verify all snippets
  against `dist/index.d.ts`/source.
- **Breaking change:** no.

### A3. GitHub metadata

- **Objective:** improve discoverability and credibility.
- **Actions (via `gh repo edit` / GitHub UI — not file edits):**
  - `sekar-ui` description → "Sekar UI — an opinionated React UI library for
    building distinctive admin dashboards with ready-to-use components, design
    tokens, and theming."
  - `sekar-ui` homepage → `https://sofronzz.github.io/sekar-docs/`.
  - `sekar-docs` description → "Documentation & interactive preview website for
    Sekar UI."; homepage → docs URL; topics →
    `sekar-ui`, `documentation`, `react`, `vite`, `design-system`.
  - Social preview image (manual upload) composed from real assets.
- **Dependencies:** A2 (screenshots available).
- **Acceptance:** `gh repo view` shows updated description/homepage/topics.
- **Tests:** verify via `gh repo view --json`.
- **Breaking change:** no.

---

## Phase B — Package README and internal docs (P1)

### B1. Update `packages/ui/README.md`

- **Files:** `sekar-ui/packages/ui/README.md`
- **Changes:** add overlay provider note (`ToastProvider` required for
  `useToast`; `TooltipProvider` optional); add short component overview /
  category links; keep theming/SSR/localization sections.
- **Dependencies:** none.
- **Acceptance:** provider note accurate; no duplicated exhaustive API tables;
  links resolve.
- **Tests:** link check; npm consumer mental check (install → CSS → usage →
  theming).
- **Breaking change:** no.

### B2. Fix internal docs defects

- **Files & changes:**
  - `docs/rich-text-editor.md`: fix `useState` import; verify paste/sanitize
    wording against `sanitize` default `true`.
  - `docs/components.md`: rename `## New components (Phase 7)` to a
    capability-oriented heading and merge/group under appropriate categories;
    fix provider note (Tooltip optional).
  - `docs/browser-testing.md`: multi-engine (Chromium, Firefox, WebKit,
    `chromium-reduced-motion`), install all browsers, add `phase7` scenario,
    mention visual regression baselines.
  - `docs/getting-started.md`: update `test:browser` description and add
    missing scripts (`test:coverage`, `check:dist`, `check:consumer`,
    `size:check`, `check:pack`, `verify`).
  - `docs/ROADMAP.md`: mark visual regression testing done; keep "Alternate
    component level accent presets" under Next.
  - `CONTRIBUTING.md`: setup with `bun run verify`, multi-engine note, expanded
    PR checklist matching CI.
- **Dependencies:** none; can run in parallel with A1/B1 but same repo — keep in
  one reviewable set or sequential commits.
- **Acceptance:** no outdated "Chromium only" claim; commands exist in root
  `package.json`; no broken links.
- **Tests:** `bun run typecheck`, `bun run test`, `bun run build` in `sekar-ui`
  (no code change, but confirm green); Markdown link check.
- **Breaking change:** no.

### B3. Optional maintainer hygiene (P2)

- **Files:** new `SECURITY.md`, optionally
  `.github/ISSUE_TEMPLATE/bug_report.yml`, `PULL_REQUEST_TEMPLATE.md`,
  `CODE_OF_CONDUCT.md`.
- **Dependencies:** none.
- **Acceptance:** concise, links to responsible disclosure/private advisory;
  do not overdocument.
- **Breaking change:** no.

---

## Phase C — Documentation website (P1)

All website changes are in `sekar-preview` (remote `sofronzz/sekar-docs`).
Preserve the uncommitted product-experience work in the working tree; do not
revert those files.

### C1. Add repository README (and license) to `sekar-docs`

- **Files:** new `sekar-preview/README.md`; new `sekar-preview/LICENSE` (MIT,
  matching `sekar-ui`).
- **Contents:** purpose, relationship to `sekar-ui`, stack, local dev
  (`bun install`, `bun run dev`), scripts (`typecheck`, `test`, `build`,
  `generate:api`, `releases:fetch`), generated files (`src/generated/*`),
  deployment (GitHub Pages via workflow), content structure (`src/site`,
  `i18n.tsx`, `content.ts`), note that the package is consumed from npm.
- **Dependencies:** none.
- **Acceptance:** README accurate against `package.json`; license set in GitHub
  metadata.
- **Tests:** not applicable (docs); run `bun test` to confirm suite still green.
- **Breaking change:** no.

### C2. Fix website content claims

- **Files:** `sekar-preview/src/site/content.ts`
- **Changes:**
  - Line ~402/403 (id/en): replace "every component has a props playground"
    with accurate wording (live preview + API reference for all; interactive
    props playground for a growing set). Keep tone honest.
  - Line ~1599: replace "Semua komponen meneruskan className dan atribut HTML
    native" with "Komponen meneruskan `className`; banyak juga meneruskan
    atribut HTML standar".
  - Add tests in `src/site/productExperience.test.tsx` or content test to
    guard against the overclaim (e.g. assert content does not contain
    "Every component has" + "playground" pair, or snapshot of key claims).
- **Dependencies:** none.
- **Acceptance:** no contradictory claim between `content.ts` and
  `ComponentDetailPage` fallback text; bilingual strings both corrected.
- **Tests:** `bun run typecheck`, `bun test`.
- **Breaking change:** no.

### C3. Metadata drift mitigation

- **Files:** `sekar-preview/index.html`, optionally
  `scripts/sync-sekar-version.mjs` or build step.
- **Changes:** document or automate `softwareVersion` in JSON-LD from the
  installed package version / releases snapshot (e.g. a build-time replace in
  `scripts/` that runs before `vite build`). If automation is not justified,
  add a short comment + checklist note in `README.md` (from C1).
- **Dependencies:** C1.
- **Acceptance:** JSON-LD `softwareVersion` matches installed
  `@sofronzz/sekar-ui` version after build.
- **Tests:** `bun run build`; grep built `dist/index.html` for version.
- **Breaking change:** no.

### C4. Landing/docs polish (low priority)

- **Files:** `sekar-preview/src/site/docs/DocsHome.tsx`,
  `src/site/docs/ComponentPlayground.tsx` (optional additions),
  `src/site/content.ts` icon map.
- **Changes:**
  - Extend `guideIcons` for newer guides (vite, dark-mode, localization,
    accessibility, composition, migration, troubleshooting) so they do not all
    fall back to `FileText`.
  - Consider making token/icon counts derive from generated data if cheap;
    otherwise keep bounds accurate ("170+", "60+").
  - Optionally add playground configs for high-value components
    (`select`, `tabs`, `accordion`, `tooltip`, `pagination`) — only if time;
    must not regress existing playground tests.
- **Dependencies:** C2.
- **Acceptance:** no missing keys; tests green; new playgrounds have controls
  generating valid code.
- **Tests:** `bun run typecheck`, `bun test`, `bun run build`.
- **Breaking change:** no.

---

## Phase D — Cross-repository consistency pass (P1)

- **Objective:** single-source facts across repos.
- **Files:** `sekar-ui/README.md`, `sekar-ui/packages/ui/README.md`,
  `sekar-ui/docs/*.md`, `sekar-preview/src/site/content.ts`,
  `sekar-preview/index.html`, `sekar-preview/README.md`.
- **Checklist of facts to align:**
  - Theme modes and `SekarProvider` props.
  - Overlay provider requirements.
  - Icon count (68 + `SekarLogo`), component count wording.
  - Browser test engines.
  - Current version/release (`1.4.1` at time of writing).
  - Playground availability wording.
  - No unreleased feature presented as available.
- **Dependencies:** A, B, C.
- **Acceptance:** cross-repo fact table in
  `docs/documentation-audit.md` has no "inconsistent" rows.
- **Tests:** manual checklist + grep for stale strings
  (`Chromium only`, `TooltipProvider` requirement, `v1.3.0`, `50+ hand-tuned`,
  `from "@sofronzz/sekar-ui"` near `useState`).
- **Breaking change:** no.

---

## Phase E — Final validation (P1)

- **sekar-ui:**
  - `bun run typecheck`
  - `bun run test`
  - `bun run build`
  - Fenced-aware Markdown link/anchor check across `README.md`,
    `packages/ui/README.md`, `CONTRIBUTING.md`, `docs/`.
  - Verify every README code snippet imports only exports confirmed in
    `packages/ui/dist/index.d.ts` (and React hooks from `react`).
- **sekar-preview:**
  - `bun run typecheck`
  - `bun test`
  - `bun run build`
  - Verify routes listed in Phase 3 exist; check language switch updates
    `document.documentElement.lang`; confirm generated `dist/index.html`
    metadata (`softwareVersion`, canonical, OG) is correct; confirm sitemap /
    robots / `.nojekyll` copied to `dist/`.
  - Mobile layout spot check of landing + docs detail page.
- **GitHub:**
  - `gh repo view` both repos confirm description/homepage/topics.
  - Markdown rendering spot check (relative screenshot paths resolve on GitHub).
- **Acceptance:** all commands pass; no broken links; no factual mismatch.

---

## Dependencies summary

```
A1 ──> A2 ──> A3
B1 ──┐
B2 ──┼──> D ──> E
C1 ──┼──> D
C2 ──┘
C3 (needs C1)
C4 (needs C2)
```

Suggested execution order:

1. A1 + B2 (quick factual fixes; same repo) → verify.
2. A2 (README restructure + screenshots) → verify.
3. B1, B3 → verify.
4. C1, C2, C3 → verify in `sekar-preview`.
5. C4 (optional).
6. D (consistency pass) + E (final validation).
7. A3 (GitHub metadata updates) once files are pushed.

---

## Risk & scope notes

- **Do not break existing functionality:** website product-experience changes
  in `sekar-preview` working tree are uncommitted; review diff before editing
  overlapping files (`content.ts`, `LandingPage.tsx`, `index.html`).
- **Screenshots:** only use real files from
  `sekar-preview/docs/screenshots/`; copying them into `sekar-ui/docs/screenshots/`
  duplicates binaries across repos. Alternative: reference raw GitHub URLs from
  `sekar-docs` (fragile if repo path changes). Recommendation: copy selected
  3–4 files into `sekar-ui/docs/screenshots/` for self-contained GitHub
  rendering.
- **Generated API data:** `sekar-preview/src/generated/component-api.json` is
  produced by `scripts/generate-component-api.mjs` from the installed package
  declarations; do not hand-edit.
- **Releases snapshot:** `src/generated/releases.json` is a fetched snapshot;
  only refresh when a new release exists.
- **No library changes:** if any snippet cannot be made accurate without a
  library change, report it rather than modifying component behavior in this
  task.
- **No commits/pushes** were made during the audit phase; implementation should
  be reviewed before pushing (and browser test CI failure was addressed
  separately in `ccc07a4`).
