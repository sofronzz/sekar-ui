# Contributing to Sekar

Thanks for helping improve Sekar! This repository is a Bun workspace focused on
the publishable `@sofronzz/sekar-ui` React library (plus internal source
packages). The preview/docs website lives in a separate repo.

## Setup

```sh
bun install
bun run verify
```

`bun run verify` runs the same core gate as CI: typecheck, test coverage, build,
dist/consumer checks, size budget, and package checks.

## Before opening a PR

Run all checks:

```sh
bun run verify
bun run test:browser
```

The browser tests run across Chromium, Firefox, and WebKit (plus a reduced-motion
project) and require those Playwright browser binaries; see
[`docs/browser-testing.md`](docs/browser-testing.md).

## Guidelines

- **Design tokens first.** Never hardcode colors, radii, or shadows in
  components. Use existing tokens/utilities or add a token to
  `packages/tokens/src/primitives.tokens.json` / `semantic.tokens.json` /
  `components.tokens.json` and run `bun run tokens:build`.
- **Keep the visual language.** Single purple accent, radius 10px, hard pop
  shadows. Avoid glass/blur/translucent gradients. Light and dark themes share
  the same identity (cream/ink in light, deep ink in dark).
- **Component pattern.** New React components live in
  `packages/react/src/components/<name>/`, are exported from
  `packages/react/src/index.ts` (and therefore re-exported by `@sofronzz/sekar-ui`).
- **Public API surface.** `@sofronzz/sekar-ui` re-exports `@sekar/react`, `@sekar/icons`,
  and `SekarProvider`. Add any new public utility to `packages/ui/src/index.ts`.

- **Tests.** Add or update tests for component logic, provider theming, or
  build output when relevant (`bun run test`). Use `bun run test:browser` for
  keyboard, focus, responsive, visual regression, and browser accessibility
  behavior across Chromium, Firefox, and WebKit.
- **Accessibility.** Use semantic elements, labels/aria attributes, and visible
  focus states. Interactive controls should be keyboard reachable.

## Commit messages

Use conventional commits, e.g.:

```
feat: add data table row selection
fix: keep date picker inside viewport
docs: update component usage guide
```

## Pull request checklist

- [ ] `bun run typecheck` passes
- [ ] `bun run test` / `bun run test:coverage` passes
- [ ] `bun run build` passes
- [ ] `bun run check:dist`, `bun run check:consumer`, `bun run size:check`, and `bun run check:pack` pass (`bun run verify` runs all of these)
- [ ] `bun run test:browser` passes when interactive behavior changed
- [ ] New component is exported and documented in `docs/components.md`
