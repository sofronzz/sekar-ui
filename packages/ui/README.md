# @sofronzz/sekar-ui

Single-package **Sekar v1** admin dashboard UI kit: React components, custom
icons, design tokens, bundled fonts, and compiled CSS.

📖 **Docs & live preview:** <https://sofronzz.github.io/sekar-docs/>

## Install

```sh
bun add @sofronzz/sekar-ui
# or npm install @sofronzz/sekar-ui
```

React 18+ / React DOM 18+ are peer dependencies.

## Usage

```tsx
import "@sofronzz/sekar-ui/styles.css";
import { Button, Badge, DataTable, MetricCard, Wallet } from "@sofronzz/sekar-ui";

export function Example() {
  return (
    <div>
      <MetricCard label="Revenue" value="Rp 125.400.000" icon={<Wallet className="h-4 w-4" />} />
      <Button>Save</Button>
      <Badge variant="success" size="sm">Active</Badge>
    </div>
  );
}
```

`@sofronzz/sekar-ui/styles.css` already includes:

- Fredoka (display) + Plus Jakarta Sans (body) fonts
- design tokens (`--k-*` CSS variables)
- base styles + panel surfaces + effects
- compiled Tailwind utilities used by the components

No Tailwind setup is required.

## Theming

### Option 1 — CSS variables (works everywhere)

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

Load your custom font separately (Google Fonts / self-host). When overridden,
the bundled Sekar fonts are not downloaded by the browser.

### Option 2 — `SekarProvider` (JSX config)

```tsx
import "@sofronzz/sekar-ui/styles.css";
import { SekarProvider } from "@sofronzz/sekar-ui";

<SekarProvider
  theme={{
    fontDisplay: '"Inter", sans-serif',
    fontBody: '"Inter Variable", sans-serif',
    accent: "#2563eb",
    accentStrong: "#3b82f6",
    accentAlt: "#1d4ed8",
    accentSoft: "#dbeafe",
    radius: 12,
  }}
>
  <App />
</SekarProvider>;
```

Available theme keys: `fontDisplay`, `fontBody`, `fontMono`, `accent`,
`accentStrong`, `accentAlt`, `accentSoft`, `accentText`, `accentHover`, `ring`,
`switchOnBg`, `switchOffBg`, `switchThumb`, `background`,
`surface`, `surfaceAlt`, `surfaceInset`, `text`, `textMuted`, `border`,
`borderStrong`, `borderSubtle`, `shadow`, `stateHover`, `stateActive`,
`stateSelected`, `overlayBackdrop`, `lav`, `pink`, `gold`, `success`,
`successSoft`, `successText`, `warning`, `warningSoft`, `warningText`, `danger`,
`dangerSoft`, `dangerText`, `info`, `infoSoft`, `infoText`, `radius`.

### Dark and system modes

```tsx
<SekarProvider mode="dark" theme={{ accent: "#2563eb" }}>
  <App />
</SekarProvider>
```

`mode` accepts `"light" | "dark" | "system"` (`system` follows
`prefers-color-scheme`). Omitting `mode` leaves the document mode untouched so
existing light-theme apps keep their current behavior. Custom accent tokens in
dark mode are derived against the dark palette.

For nested or island theming use `scope="local"`, which renders an inline-scoped
wrapper with `display: contents` and works during SSR without a flash:

```tsx
<SekarProvider scope="local" mode="dark" theme={{ accent: "#2563eb" }}>
  <DarkIsland />
</SekarProvider>
```

### SSR / no theme flash

Emit the variables in your document head and restore the persisted mode before
paint:

```tsx
import { themeToCssText, getThemeInitScript } from "@sofronzz/sekar-ui";

const css = themeToCssText({ accent: "#2563eb" }); // ":root{--k-color-accent:#2563eb;…}"
const script = getThemeInitScript({ defaultMode: "system" }); // reads localStorage["sekar-theme"]
```

Render `<style dangerouslySetInnerHTML={{ __html: css }} />` and the init script
in the document head before the app hydrates.

## Tailwind users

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

You can still import `@sofronzz/sekar-ui/styles.css` for the combined CSS bundle.

## CSS entry points

The stylesheet is also available split for apps that want finer control:

| Import | Contents |
| --- | --- |
| `@sofronzz/sekar-ui/styles.css` | Combined bundle (fonts + tokens + base + utilities) |
| `@sofronzz/sekar-ui/tokens.css` | Theme CSS variables (light/dark/system) only |
| `@sofronzz/sekar-ui/base.css` | Surface styles + minimal reset |
| `@sofronzz/sekar-ui/utilities.css` | Compiled Tailwind utilities for component classes |

## What's included

- Components: Button, Badge, Input, Textarea, Label, SearchField, Select,
  Combobox, DateInput, TimeInput, Checkbox, Switch, ToggleButton, Card,
  MetricCard, DataTable, Tabs, Timeline, DescriptionList, Progress,
  Pagination, NavigationItem, Spinner, Skeleton, Separator, Grid, Dialog,
  Sheet, DropdownMenu, Tooltip, Toast, Alert, Accordion, Collapsible,
  Carousel, CodeBlock, FileUpload, ContentState, charts
  (Area/Line/Bar/HorizontalBar/StackedBar/Donut/Sparkline), Avatar/AvatarGroup,
  Breadcrumb, RadioGroup, Slider, Popover, HoverCard, ScrollArea, ContextMenu,
  Menubar, DateCalendar, DateRangePicker, CommandPalette, Resizable,
  TreeView
- Icons: custom SVG set + `SekarLogo`
- Utilities: `cn`, `SekarProvider`, `themeToCssVars`, `createSekarTheme`, `deriveAccentTokens`
- Editor: `RichTextEditor`, `sanitizeRichText` + `.k-prose` / `.k-editor-content` styles (Quill/TinyMCE/Summernote compatible)

See the [components guide](../../docs/components.md) for the full reference by
category (inputs, data display, charts, overlays, navigation, utilities), or the
[docs website](https://sofronzz.github.io/sekar-docs/) for live previews.

## Overlay providers

- `ToastProvider` is required at the app root to use `useToast()`.
- `TooltipProvider` is optional — `Tooltip` works standalone and falls back to a
  local provider; wrap the app once to share delay/dismiss behavior.

## Localization

Built-in catalogs: `en-US` (default) and `id-ID`.

```tsx
import { SekarLocaleProvider, useSekarLocale } from "@sofronzz/sekar-ui";

<SekarLocaleProvider locale="id-ID">
  <App />
</SekarLocaleProvider>;
```

Components use the active locale for dates/calendar (month & weekday names, week
start), numbers/currency, and internal text. Override individual strings with
`messages`, or per-component `labels`/`messages` props. `useSekarLocale()`
exposes `Intl` helpers (`date.formatDate`, `number.formatCurrency`, …) and `dir`
(`ltr`/`rtl`). See [`docs/localization.md`](../../docs/localization.md).

## Packaging & quality

- **ESM-only**: the package ships ESM (`dist/index.js`) with bundled TypeScript
  declarations (`dist/index.d.ts`). CommonJS consumers must use dynamic
  `import()`.
- **Tree-shakeable**: importing a single component only pulls in that component
  and its dependencies.
- **Quality gates**: coverage thresholds, SSR/hydration tests, open-overlay axe
  audits, dist/exports verification, consumer typecheck + bundle smoke test,
  size budgets (`size-limits.json`), `publint` + `attw`, and multi-engine
  Playwright tests (Chromium, Firefox, WebKit, reduced motion, visual
  regression). See [`docs/quality.md`](../../docs/quality.md).

## Notes

- Passing only `accent` to `SekarProvider` automatically derives the remaining
  accent tokens.
- `SekarProvider` applies CSS variables on mount and restores them on unmount.
  Nested providers compose in mount order and restore the parent theme in any
  unmount order. The provider is SSR-safe (no `useLayoutEffect` warning); to
  avoid a theme flash on the server, emit the `themeToCssVars(theme)` map in
  your root stylesheet/markup.
- Light theme, single accent, 10px radius, hard pop shadows are the default
  Sekar v1 visual language.
- `"use client"` is set on the package entry for Next.js app router.


## License

MIT © Sekar Authors
