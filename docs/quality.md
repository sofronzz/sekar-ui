# Quality Engineering

Quality gates for `@sofronzz/sekar-ui`. Run everything from the repository root.

## One-command verification

```sh
bun run typecheck        # @sekar/react + @sofronzz/sekar-ui
bun run test:coverage    # Vitest + v8 coverage + thresholds
bun run build            # tokens + tsup ESM/dts + CSS/fonts/preset
bun run check:dist       # dist artifacts, exports map, "use client", tokens, types
bun run check:consumer   # TS consumer typecheck + bundle + tree-shaking probe
bun run size:check       # bundle/CSS budgets (size-limits.json)
bun run check:pack       # publint + attw (esm-only profile)
bun run test:browser     # Playwright (Chromium, Firefox, WebKit, reduced motion)
```

`bun run verify` chains typecheck → coverage → build → dist/consumer/size/pack checks.

## Tests

- **Unit/behavior** — Vitest + React Testing Library in `packages/ui/src/*.test.tsx`.
- **Accessibility** — axe-core via `src/test-utils/a11y.ts`; includes open-state
  audits for portal overlays (`overlays.a11y.test.tsx`).
- **SSR** — `ssr.render.test.tsx` runs `renderToString` over the full component
  catalog in a Node environment; `ssr.hydrate.test.tsx` checks `hydrateRoot`
  produces no hydration mismatches.
- **Coverage** — `test:coverage` covers both `packages/ui/src` and
  `packages/react/src`; thresholds live in `packages/ui/vitest.config.ts`.
  Current baseline is ~78% statements / ~70% branches / ~77% functions / ~82% lines.
  Raise thresholds when coverage improves.

## Browser tests

Playwright projects (`packages/ui/playwright.config.ts`):

| Project | Scope |
| --- | --- |
| `chromium` | All specs except motion |
| `firefox` | All specs except visual/motion |
| `webkit` | All specs except visual/motion (macOS skips Tab-dependent specs due to system Tab focus preference) |
| `chromium-reduced-motion` | `motion.spec.ts` with `prefers-reduced-motion: reduce` |

Visual regression baselines live in `packages/ui/tests/browser/__screenshots__`
(`components-chromium.png`, `phase7-chromium.png`, `data-table-basic-chromium.png`).
Regenerate after intentional visual changes:

```sh
cd packages/ui
./node_modules/.bin/playwright test tests/browser/visual.spec.ts --project=chromium --update-snapshots=all
```

Fixture scenarios live in `packages/ui/tests/browser/fixture/main.tsx` and are
selected with `?scenario=<name>`.

## Packaging & performance checks

- `check:dist` verifies built files exist, `dist/index.js` starts with
  `"use client"`, no internal `@sekar/*` imports remain, dark theme tokens are
  present, type exports are emitted, and every `exports` target exists.
- `check:consumer` typechecks `tests/consumer` against `dist/index.d.ts`, bundles
  the consumer app with esbuild (including packaged CSS/fonts), and asserts a
  Button-only import does not include DataTable code.
- `size:check` measures `dist/index.js`, `dist/styles.css`, Button-only and
  DataTable-only tree-shaken bundles against `size-limits.json`. Update budgets
  only when a size change is intentional.
- `check:pack` runs `publint` and `@arethetypeswrong/cli --pack --profile esm-only`
  (CSS subpaths excluded as they are not JS entry points).

## CI / CD

`.github/workflows/ci.yml` runs:

1. **Verify** on Node 20 and 22: typecheck, coverage with thresholds, build, all
   packaging/size checks, coverage artifact upload.
2. **Browser tests** on Chromium, Firefox and WebKit with artifacts uploaded on
   failure.
3. **React 18 / 19 compatibility matrix** (unit tests).
4. **Dependency review** on pull requests.

`.github/workflows/publish.yml` requires the protected `npm` environment, checks
that the tag commit is contained in `main` and matches the package version, runs
all quality/packaging checks plus Chromium browser tests, then publishes with
provenance (beta dist-tag for prerelease versions).

## Known local limitations

- Firefox may fail to launch in restricted/sandboxed terminals with
  “Could not find profile folder”; CI and normal terminals run it normally.
- On macOS, WebKit follows the system Tab-highlighting preference; Tab-driven
  specs are skipped there and run on Linux WebKit in CI.
