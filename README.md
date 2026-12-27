<div align="center">
  <img src="docs/logo/sekar-wanita-jawa-badge.svg" alt="Sekar UI logo" width="160" height="160" />
</div>

<h1 align="center">Sekar UI</h1>

<div align="center">

[![npm version](https://img.shields.io/npm/v/%40sofronzz%2Fsekar-ui?color=%237C4DFF&label=npm)](https://www.npmjs.com/package/@sofronzz/sekar-ui)
[![npm downloads](https://img.shields.io/npm/dm/%40sofronzz%2Fsekar-ui?color=%237C4DFF)](https://www.npmjs.com/package/@sofronzz/sekar-ui)
[![license MIT](https://img.shields.io/badge/license-MIT-1B1530)](LICENSE)
[![react >=18](https://img.shields.io/badge/react-%3E%3D18-1B1530)](https://react.dev)
[![docs](https://img.shields.io/badge/docs-sofronzz.github.io%2Fsekar--docs-7C4DFF)](https://sofronzz.github.io/sekar-docs/)

</div>

**Sekar UI** is an opinionated React admin dashboard UI library: a cream + ink
palette, a single purple accent, 10px radii, and hard "pop" shadows. One
package ships components, icons, design tokens, fonts, and compiled CSS — so
you can install once and start building.

**Docs:** [sofronzz.github.io/sekar-docs](https://sofronzz.github.io/sekar-docs/) ·
**Live preview:** [Dashboard / CMS / Theme Playground](https://sofronzz.github.io/sekar-docs/#/preview) ·
**npm:** [@sofronzz/sekar-ui](https://www.npmjs.com/package/@sofronzz/sekar-ui) ·
**GitHub:** [sofronzz/sekar-ui](https://github.com/sofronzz/sekar-ui)

## Table of contents

- [What is Sekar UI?](#what-is-sekar-ui)
- [Design philosophy](#design-philosophy)
- [Why Sekar UI?](#why-sekar-ui)
- [Visual preview](#visual-preview)
- [Main features](#main-features)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Package exports](#package-exports)
- [Component overview](#component-overview)
  - [DataTable](#datatable)
  - [RichTextEditor](#richtexteditor)
- [Theming](#theming)
- [Next.js integration](#nextjs-integration)
- [Documentation](#documentation)
- [Repository structure](#repository-structure)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

## What is Sekar UI?

Sekar UI (`@sofronzz/sekar-ui`) is a single ESM-only React package for building
admin dashboards and CMS interfaces. It bundles a component library, 68
hand-tuned SVG icons plus `SekarLogo`, design tokens, fonts, and compiled CSS
in one install. React 18+ and React DOM 18+ are the only peer dependencies.

The library currently ships **54 documented components** (listed in the website
registry) and **409 exported symbols**, with full TypeScript types.

## Design philosophy

Sekar UI follows one visual language across every component:

| Aspect | Value |
| --- | --- |
| Background | `#FFF8EC` (cream) |
| Text / border | `#1B1530` (ink) |
| Primary accent | `#7C4DFF` (grape) |
| Radius | `10px` everywhere |
| Shadow | hard offset pop shadows (no blur) |
| Fonts | Fredoka (display) · Plus Jakarta Sans (body) |
| Theme | light · dark · system, single accent |

Design rules enforced across the library:

1. Never hardcode colors, radii, or shadows — use tokens or preset utilities
   (`bg-surface`, `border-border`, `shadow-pop-md`, …).
2. Surfaces use `.k-panel` / `.k-panel-alt` / `.k-panel-inset`; no glass, blur,
   or translucent gradients.
3. One accent (`--k-color-accent*`).
4. Radius is 10px everywhere.

Token source of truth lives in `packages/tokens/src/`:
`primitives.tokens.json` → `semantic.tokens.json` (light & dark) →
`components.tokens.json`. See [`docs/design-tokens.md`](docs/design-tokens.md).

## Why Sekar UI?

- **Single package, zero setup** — `import "@sofronzz/sekar-ui/styles.css"` gives
  you bundled fonts, design tokens, base styles, panel surfaces, and compiled
  component utilities. No Tailwind setup is required.
- **Tokens + theming built in** — light, dark, and system modes via
  `SekarProvider` (or `data-sekar-theme`), with `document` and `local` themes,
  CSS variables, and an SSR helper (`getThemeInitScript`) to avoid theme flash.
- **Custom icon set** — 68 hand-tuned SVG icons plus `SekarLogo`, no external
  icon dependency.
- **Data-heavy components** — `DataTable` with sorting, filtering, selection,
  pagination, and server-side controls, plus lightweight SVG/HTML charts.
- **Accessible by default** — semantic markup, ARIA labels, keyboard
  navigation, and visible focus states, backed by automated tests and quality
  gates.
- **App Router ready** — the package entry has `"use client"` for Next.js.

## Visual preview

The hosted documentation site includes interactive previews:

- **[Dashboard preview](https://sofronzz.github.io/sekar-docs/#/preview)** —
  an admin dashboard composed from Sekar UI components.
- **[CMS preview](https://sofronzz.github.io/sekar-docs/#/preview)** — a
  content-management layout using the same primitives and data components.
- **[Theme Playground](https://sofronzz.github.io/sekar-docs/#/preview)** —
  try accent, mode, and radius changes live.
- **[Component gallery](https://sofronzz.github.io/sekar-docs/#/docs/components)** —
  browse all 54 documented components.

## Main features

- **Complete admin kit** — buttons, forms, data table, charts, dialogs, sheets,
  dropdowns, tabs, timeline, toast, and more.
- **Themeable** — override `--k-*` CSS variables or pass a theme object to
  `SekarProvider` (fonts, accent, surfaces, radius, shadow).
- **Localization helpers** — `SekarLocaleProvider` and `useSekarLocale`.
- **SSR-friendly theming** — `themeToCssVars`, `themeToCssText`,
  `createSekarTheme`, and `getThemeInitScript`.
- **Tailwind compatible** — opt-in preset plus split CSS entry points for apps
  that extend Tailwind.
- **Quality gates** — typecheck, unit/component tests, browser tests, bundle
  size checks, consumer checks, and publish checks.

## Installation

```sh
# bun
bun add @sofronzz/sekar-ui

# npm
npm install @sofronzz/sekar-ui

# pnpm
pnpm add @sofronzz/sekar-ui
```

Peer dependencies:

```sh
bun add react react-dom
```

Requires React `>=18` and React DOM `>=18`. The package is ESM-only.

## Quick start

Import the stylesheet once at your app entry, then import components and icons
from the same package.

```tsx
// main.tsx / layout.tsx
import "@sofronzz/sekar-ui/styles.css";
```

```tsx
import { Badge, Button, Card, CardContent, MetricCard, Plus, Wallet } from "@sofronzz/sekar-ui";

export function DashboardHeader() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <MetricCard
          label="Revenue"
          value="Rp 125.400.000"
          trend="+12.5%"
          icon={<Wallet className="h-4 w-4" />}
        />
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">Active</Badge>
          <Button>
            <Plus className="h-4 w-4" />
            Add data
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

## Package exports

| Import | What you get |
| --- | --- |
| `@sofronzz/sekar-ui` | All components, 68 icons + `SekarLogo`, `cn`, `SekarProvider`, `themeToCssVars`, `themeToCssText`, `getThemeInitScript`, `createSekarTheme`, `deriveAccentTokens`, `SekarLocaleProvider`, `useSekarLocale`, `sanitizeRichText`, and TypeScript types |
| `@sofronzz/sekar-ui/styles.css` | Fonts + tokens + base + surfaces + compiled utilities |
| `@sofronzz/sekar-ui/tokens.css` | Design tokens (CSS variables) only |
| `@sofronzz/sekar-ui/base.css` | Base styles, reset, and surface primitives |
| `@sofronzz/sekar-ui/utilities.css` | Compiled component utilities |
| `@sofronzz/sekar-ui/tailwind-preset` | Tailwind preset for apps extending Tailwind |
| `@sofronzz/sekar-ui/package.json` | Package metadata |

The main entry has `"use client"` set, so components can be imported directly
from Next.js client components and pages.

## Component overview

Every component accepts `className` and spreads standard HTML attributes.
Browse the full API reference in [`docs/components.md`](docs/components.md) or
on the [website component pages](https://sofronzz.github.io/sekar-docs/#/docs/components).
Each component also has a detail page at
`https://sofronzz.github.io/sekar-docs/#/docs/components/<id>`.

- **Primitives & forms** — `Button`, `Badge`, `Input`, `Textarea`, `Label`,
  `SearchField`, `Select`, `Combobox`, `DateInput`, `TimeInput`, `Checkbox`,
  `Switch`, `ToggleButton`, `Progress`, `Separator`, `Spinner`, `Skeleton`,
  `FileUpload`, `Grid`, `GridItem`.
- **Data display & layout** — `DataTable`, `RichTextEditor`, `Card`,
  `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`,
  `Accordion`, `Collapsible`, `Carousel`, `CodeBlock`, `MetricCard`, `Tabs`,
  `Timeline`, `DescriptionList`, `Pagination`, `NavigationItem`,
  `ContentState`.
- **Charts** — `AreaChart`, `LineChart`, `BarChart`, `HorizontalBarChart`,
  `StackedBarChart`, `DonutChart`, `Sparkline`, plus `CHART_PALETTE`.
- **Overlays & feedback** — `Dialog`, `Sheet`, `DropdownMenu`, `Tooltip`,
  `ToastProvider`, `useToast`, `Alert`, `AlertTitle`, `AlertDescription`,
  `AlertAction`.
- **Localization & utilities** — `SekarLocaleProvider`, `useSekarLocale`, `cn`,
  `sanitizeRichText`, and the theming helpers listed above.

Provider nuances:

- `ToastProvider` is required for `useToast`; wrap your app or feature root.
- `Tooltip` works standalone; a shared `TooltipProvider` is optional.

### DataTable

```tsx
import { DataTable, type DataTableColumn } from "@sofronzz/sekar-ui";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited";
}

const columns: DataTableColumn<User>[] = [
  { key: "name", header: "Name", accessor: (u) => u.name },
  { key: "email", header: "Email", accessor: (u) => u.email },
  { key: "role", header: "Role", accessor: (u) => u.role },
  { key: "status", header: "Status", accessor: (u) => u.status },
];

export function UsersTable({ users }: { users: User[] }) {
  return (
    <DataTable
      columns={columns}
      data={users}
      rowKey={(u) => u.id}
      searchable
      selectable
      pageSize={10}
      filters={[{ key: "status", label: "Status" }]}
      onSelectionChange={(rows) => console.log(rows)}
    />
  );
}
```

`DataTable` supports client-side and server-side sorting, search, filtering,
pagination, selection, sticky headers, loading/empty states, and localized
labels. See [`docs/components.md`](docs/components.md) for the full prop list.

### RichTextEditor

```tsx
import { useState } from "react";
import { RichTextEditor } from "@sofronzz/sekar-ui";

export function PostBody() {
  const [html, setHtml] = useState("<p>Hello <strong>Sekar</strong>!</p>");
  return (
    <RichTextEditor
      value={html}
      onChange={setHtml}
      placeholder="Write something…"
      minHeight={240}
    />
  );
}
```

`RichTextEditor` is dependency-free and outputs sanitized HTML by default.
Render it outside the editor with the bundled content class:

```tsx
<article className="k-prose" dangerouslySetInnerHTML={{ __html: html }} />
```

See [`docs/rich-text-editor.md`](docs/rich-text-editor.md) for content styling,
external editors, and sanitization details.

## Theming

Sekar ships light, dark, and system color modes (`mode` on `SekarProvider` or
`data-sekar-theme` on `<html>`), while colors, fonts, radius, and shadow remain
customizable per app.

```tsx
import { SekarProvider } from "@sofronzz/sekar-ui";

<SekarProvider mode="system" theme={{ accent: "#2563eb", radius: 12 }}>
  <App />
</SekarProvider>
```

`SekarProvider` accepts `theme`, `mode` (`light` | `dark` | `system`), and
`scope` (`document` | `local`). Use `scope="local"` for an inline-scoped nested
theme.

For SSR without a theme flash, emit the init script produced by
`getThemeInitScript()` in `<head>`:

```tsx
import { getThemeInitScript } from "@sofronzz/sekar-ui";

const script = getThemeInitScript({ storageKey: "sekar-theme", defaultMode: "system" });
// <script dangerouslySetInnerHTML={{ __html: script }} />
```

Use `themeToCssVars()` for the CSS variable map, `themeToCssText()` for an SSR
`<style>` rule, `createSekarTheme()` to build a complete theme from an accent,
and `deriveAccentTokens()` for the raw derived accent tokens.

```css
@import "@sofronzz/sekar-ui/styles.css";

:root {
  --k-font-display: "Inter", sans-serif;
  --k-font-sans: "Inter Variable", sans-serif;
  --k-color-accent: #2563eb;
  --k-color-accent-strong: #3b82f6;
  --k-color-accent-alt: #1d4ed8;
  --k-color-accent-soft: #dbeafe;
  --k-color-accent-text: #ffffff;
  --k-radius-md: 12px;
}
```

See [`docs/design-tokens.md`](docs/design-tokens.md) for the layered token
system and the [theming guide](https://sofronzz.github.io/sekar-docs/#/docs/theming)
for runtime and CSS variable examples.

Consumers extending Tailwind can use the preset:

```js
// tailwind.config.js
import preset from "@sofronzz/sekar-ui/tailwind-preset";

export default {
  presets: [preset],
  content: [
    "./src/**/*.{ts,tsx}",
    "./node_modules/@sofronzz/sekar-ui/dist/**/*.js",
  ],
};
```

You can import `@sofronzz/sekar-ui/styles.css` for the combined bundle, or use
the split entry points `tokens.css`, `base.css`, and `utilities.css`.

## Next.js integration

The package entry starts with `"use client"`, so components can be imported
directly from client components or pages. In the App Router, import the CSS in
`app/layout.tsx`:

```tsx
import "@sofronzz/sekar-ui/styles.css";
```

For SSR theming, pair `themeToCssText()` with `getThemeInitScript()` in the
document head. See the [Next.js guide](https://sofronzz.github.io/sekar-docs/#/docs/nextjs)
for a complete example.

## Documentation

- **[Documentation & live preview](https://sofronzz.github.io/sekar-docs/)** —
  hosted docs site: guides, component reference, theming, and previews
- **[Getting started](https://sofronzz.github.io/sekar-docs/#/docs/getting-started)**
- **[Components](https://sofronzz.github.io/sekar-docs/#/docs/components)**
- **[Theming](https://sofronzz.github.io/sekar-docs/#/docs/theming)**
- **[Next.js](https://sofronzz.github.io/sekar-docs/#/docs/nextjs)**
- **[Dark mode](https://sofronzz.github.io/sekar-docs/#/docs/dark-mode)**
- **[Localization](https://sofronzz.github.io/sekar-docs/#/docs/localization)**
- **[Accessibility](https://sofronzz.github.io/sekar-docs/#/docs/accessibility)**
- **[Migration](https://sofronzz.github.io/sekar-docs/#/docs/migration)**
- **[Troubleshooting](https://sofronzz.github.io/sekar-docs/#/docs/troubleshooting)**
- **[Vite](https://sofronzz.github.io/sekar-docs/#/docs/vite)**
- **[Composition](https://sofronzz.github.io/sekar-docs/#/docs/composition)**

Repository docs:

- [`packages/ui/README.md`](packages/ui/README.md) — package usage & theming
- [`docs/getting-started.md`](docs/getting-started.md)
- [`docs/design-tokens.md`](docs/design-tokens.md)
- [`docs/components.md`](docs/components.md)
- [`docs/rich-text-editor.md`](docs/rich-text-editor.md)
- [`docs/localization.md`](docs/localization.md)
- [`docs/browser-testing.md`](docs/browser-testing.md)
- [`docs/quality.md`](docs/quality.md)
- [`docs/ROADMAP.md`](docs/ROADMAP.md)
- [`CONTRIBUTING.md`](CONTRIBUTING.md)
- [`CHANGELOG.md`](CHANGELOG.md)

## Repository structure

```
sekar-ui/
├── packages/
│   ├── ui/       @sofronzz/sekar-ui — public package (bundle, styles.css, fonts, preset)
│   ├── tokens/   @sekar/tokens      — design tokens → CSS vars + TS + Tailwind preset
│   ├── surface/  @sekar/surface     — base styles, panels, dot/float effects
│   ├── react/    @sekar/react       — React component source
│   └── icons/    @sekar/icons       — custom SVG icon set
└── docs/         Guides, tokens, components, browser testing, roadmap
```

Only `@sofronzz/sekar-ui` is published to npm. The internal `@sekar/*` packages
are private and form the source consumed by the `@sofronzz/sekar-ui` bundle.
The preview/documentation website lives in a separate repository and is
published at [sofronzz.github.io/sekar-docs](https://sofronzz.github.io/sekar-docs/),
so this repo stays focused on the package.

## Development

Requirements: [Bun](https://bun.sh) ≥ 1.4 and Node ≥ 20.

```sh
bun install
bun run tokens:build  # regenerate design tokens
bun run build:ui      # build tokens + @sofronzz/sekar-ui (dist JS + styles.css + fonts)
bun run build         # build tokens + @sofronzz/sekar-ui
bun run typecheck     # TypeScript check (@sekar/react + @sofronzz/sekar-ui)
bun run test          # Vitest unit/component tests (jsdom)
bun run test:coverage # Vitest coverage with thresholds
bun run test:browser  # build, then run Playwright browser tests (multi-engine)
bun run check:dist    # verify built artifacts, exports map, "use client", tokens
bun run check:consumer # TS consumer typecheck + esbuild bundle + tree-shaking probe
bun run size          # print bundle/CSS size report
bun run size:check    # enforce bundle/CSS budgets (size-limits.json)
bun run check:pack    # publint + arethetypeswrong (esm-only)
bun run verify        # run all library quality gates
```

Browser tests use Chromium, Firefox, and WebKit (plus a reduced-motion project);
install them with `bunx playwright install chromium firefox webkit`. See
[`docs/browser-testing.md`](docs/browser-testing.md) and
[`docs/quality.md`](docs/quality.md).

Inspect the publishable tarball:

```sh
cd packages/ui && npm pack --dry-run
```

Releases are published by GitHub Actions (`.github/workflows/publish.yml`) when a
version tag matching `packages/ui/package.json` is pushed:

```sh
git tag v1.4.1 && git push origin v1.4.1
```

Prerelease versions (containing a hyphen, e.g. `1.4.2-beta.1`) are published
under the `beta` npm dist-tag; stable versions update `latest`.

## Contributing

Contributions are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for
development setup, coding conventions, and the pull request checklist.

## License

[MIT](LICENSE) © Sekar Authors
