# Getting Started

## For consumers

Install the single public package:

```sh
bun add @sofronzz/sekar-ui
# or npm install @sofronzz/sekar-ui
```

Import the compiled CSS once at your app entry, then import components/icons
from the same package:

```tsx
import "@sofronzz/sekar-ui/styles.css";
import { Button, Card, CardContent, DataTable, Plus } from "@sofronzz/sekar-ui";
```

React 18+ / React DOM 18+ are peer dependencies. See
[`packages/ui/README.md`](../packages/ui/README.md) for theming, the Tailwind
preset, and the full component list.

## For contributors (this repo)

Requirements:

- [Bun](https://bun.sh) ≥ 1.4
- Node ≥ 20

```sh
bun install
bun run build
```

### Commands

| Command | Description |
| --- | --- |
| `bun run build` | Build tokens + `@sofronzz/sekar-ui` (`dist` JS + `styles.css` + fonts) |
| `bun run build:ui` | Alias of `bun run build` |
| `bun run typecheck` | TypeScript check for `@sekar/react` and `@sofronzz/sekar-ui` |
| `bun run test` | Vitest unit/component tests (jsdom) |
| `bun run test:coverage` | Vitest with coverage thresholds |
| `bun run test:browser` | Build, then run Playwright browser tests across Chromium, Firefox, WebKit, and reduced motion |
| `bun run tokens:build` | Regenerate tokens → `packages/tokens/dist` |
| `bun run check:dist` | Verify built `dist` outputs and exports |
| `bun run check:consumer` | Typecheck + bundle smoke test as a consumer |
| `bun run size:check` | Check bundle size budgets (`size-limits.json`) |
| `bun run check:pack` | Validate package with `publint` + `attw` |
| `bun run verify` | Run all CI checks (typecheck, coverage, build, dist/consumer/size/pack checks) |

Browser tests need the Playwright Chromium, Firefox, and WebKit binaries
matching the locked `@playwright/test` version; see
[`browser-testing.md`](browser-testing.md).

To inspect what will be published:

```sh
cd packages/ui && npm pack --dry-run
```

## Project structure

```
packages/ui        @sofronzz/sekar-ui      public package (bundle + styles.css + fonts)
packages/tokens    @sekar/tokens  design tokens → CSS vars, TS types, Tailwind preset
packages/surface   @sekar/surface base styles + panel surfaces + effects
packages/react     @sekar/react   React component source
packages/icons     @sekar/icons   custom SVG icon set
docs               documentation
```

The **preview / documentation website** is intentionally kept in a separate
repository so this repo stays focused on the package. The hosted site lives at
[sofronzz.github.io/sekar-docs](https://sofronzz.github.io/sekar-docs/).
