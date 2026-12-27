# Browser Testing

Sekar UI uses [Playwright](https://playwright.dev) across Chromium, Firefox, and
WebKit for real-browser keyboard, focus, responsive, visual regression, and axe
accessibility checks. A dedicated `chromium-reduced-motion` project verifies
reduced-motion behavior. Browser tests are kept separate from the Vitest/jsdom
suite.

## Requirements

- Node.js ≥ 20 (matching `packages/ui` Vite requirements)
- Bun ≥ 1.4
- Playwright browser binaries for Chromium, Firefox, and WebKit (use the locked
  local binary so the browser revisions always match the versions in
  `bun.lock`):
  ```sh
  cd packages/ui
  ./node_modules/.bin/playwright install chromium firefox webkit
  ```
  On Linux CI, install OS dependencies too:
  ```sh
  ./node_modules/.bin/playwright install --with-deps chromium firefox webkit
  ```
  The browser revisions are determined by the `@playwright/test` version pinned
  in `packages/ui/package.json` and installed by `bun install --frozen-lockfile`.
  CI runs this install step explicitly rather than relying on a local cache.

## Commands

```sh
# Vitest (jsdom) — does not launch a browser
bun run test

# Playwright (Chromium, Firefox, WebKit, reduced motion) — builds the package CSS first
bun run test:browser

# Run Playwright directly (requires `packages/ui/dist/styles.css` from a build)
cd packages/ui
bunx playwright test

# Run a single engine/project directly
bunx playwright test --project=chromium
```

Playwright projects are defined in `packages/ui/playwright.config.ts`:

| Project | Engine / mode | Notes |
| --- | --- | --- |
| `chromium` | Desktop Chrome | Skips `motion.spec.ts` |
| `firefox` | Desktop Firefox | Skips `visual.spec.ts` and `motion.spec.ts` |
| `webkit` | Desktop Safari | Skips `visual.spec.ts` and `motion.spec.ts`; on macOS also skips `focus.spec.ts`, `keyboard.spec.ts`, and `responsive.spec.ts` (system Tab-highlight preference) |
| `chromium-reduced-motion` | Desktop Chrome, `reducedMotion: "reduce"` | Runs `motion.spec.ts` only |

The browser fixture lives in `packages/ui/tests/browser/fixture/` and imports
the actual Sekar UI source (`packages/ui/src/index.ts`) plus the generated
`packages/ui/dist/styles.css`. Scenarios are selected with the `scenario` query
parameter, e.g.:

```
/tests/browser/fixture/?scenario=data-table-full
```

Available scenarios: `components`, `file-upload`, `tabs`, `navigation`,
`data-table-basic`, `data-table-sortable`, `data-table-selectable`,
`data-table-search-filter`, `data-table-empty`, `data-table-loading`,
`data-table-full`, `phase7`.

## Visual regression

`packages/ui/tests/browser/visual.spec.ts` captures full-page screenshots of
representative fixture pages (`components`, `phase7`, `data-table-basic`) and
compares them against baselines stored in
`packages/ui/tests/browser/__screenshots__/`. Baselines are generated in
Chromium only; Firefox and WebKit skip the visual spec because font
rasterization differs across engines and operating systems. Update baselines
intentionally with `bunx playwright test --project=chromium --update-snapshots`.

## Scope and limitations

- Multi-engine coverage runs Chromium, Firefox, and WebKit; visual regression
  baselines are Chromium-only, and macOS WebKit skips Tab-driven specs as noted
  above.
- Automated browser checks are not a substitute for manual screen-reader
  testing or full WCAG compliance validation.
- The `axe-core` browser suite runs all default axe rules (including color
  contrast) on the fixture pages; it does not globally disable rules.
- Fixture and Playwright dependencies are development-only and are excluded
  from the published `@sofronzz/sekar-ui` package.
