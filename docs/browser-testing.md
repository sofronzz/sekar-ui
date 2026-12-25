# Browser Testing

Sekar UI uses [Playwright](https://playwright.dev) with Chromium for real-browser
keyboard, focus, responsive, and axe accessibility checks. Browser tests are
kept separate from the Vitest/jsdom suite.

## Requirements

- Node.js ≥ 20 (matching `packages/ui` Vite requirements)
- Bun ≥ 1.4
- Playwright Chromium browser binary:
  ```sh
  cd packages/ui
  bunx playwright install chromium
  ```
  On Linux CI, install OS dependencies too:
  ```sh
  bunx playwright install --with-deps chromium
  ```

## Commands

```sh
# Vitest (jsdom) — does not launch a browser
bun run test

# Playwright (Chromium) — builds the package CSS first, then runs browser tests
bun run test:browser

# Run Playwright directly (requires `packages/ui/dist/styles.css` from a build)
cd packages/ui
bunx playwright test
```

The browser fixture lives in `packages/ui/tests/browser/fixture/` and imports the
actual Sekar UI source (`packages/ui/src/index.ts`) plus the generated
`packages/ui/dist/styles.css`. Scenarios are selected with the `scenario` query
parameter, e.g.:

```
/tests/browser/fixture/?scenario=data-table-full
```

Available scenarios: `components`, `file-upload`, `tabs`, `navigation`,
`data-table-basic`, `data-table-sortable`, `data-table-selectable`,
`data-table-search-filter`, `data-table-empty`, `data-table-loading`,
`data-table-full`.

## Scope and limitations

- Chromium only (no Firefox/WebKit matrix yet).
- Automated browser checks are not a substitute for manual screen-reader
  testing or full WCAG compliance validation.
- The `axe-core` browser suite runs all default axe rules (including color
  contrast) on the fixture pages; it does not globally disable rules.
- Fixture and Playwright dependencies are development-only and are excluded
  from the published `@sofronzz/sekar-ui` package.
