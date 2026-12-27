# Design Tokens

Token sources live in `packages/tokens/src/` in three layers:

| File | Layer | Contents |
| --- | --- | --- |
| `primitives.tokens.json` | Primitives | radius, spacing, typography, z-index, pop shadows, motion, focus ring, state opacity, gradients, raw color palette |
| `semantic.tokens.json` | Semantic | semantic color tokens for `light` and `dark` palettes (background, surface, text, border, accent, status, state, switch, overlay…) |
| `components.tokens.json` | Component | component-level aliases (button, input, dialog, sheet, dataTable, badge, focus) |

Run `bun run tokens:build` after editing. Outputs:

| File | Purpose |
| --- | --- |
| `packages/tokens/dist/tokens.css` | CSS variables `--k-*` for light, dark and system modes |
| `packages/tokens/dist/base.css` | Same CSS variables as `tokens.css` |
| `packages/tokens/dist/index.js` | Typed JS token map |
| `packages/tokens/dist/index.d.ts` | TypeScript types |
| `packages/tokens/dist/tailwind-preset.js` | Tailwind preset (also copied to `@sofronzz/sekar-ui/tailwind-preset`) |

The `@sofronzz/sekar-ui/styles.css` bundle inlines tokens, base reset/typography and
surface CSS (`packages/surface/src/`) along with the bundled fonts and compiled
component utilities. Consumers do not need Tailwind unless they want to extend it
themselves. The Tailwind preset includes `tailwindcss-animate` for overlay enter/exit
utilities.

For finer control, the same CSS is published as split entry points (the combined
`styles.css` remains the default):

| Import | Contents |
| --- | --- |
| `@sofronzz/sekar-ui/styles.css` | Combined bundle (fonts + tokens + base + utilities) |
| `@sofronzz/sekar-ui/tokens.css` | Theme CSS variables only (light/dark/system) |
| `@sofronzz/sekar-ui/base.css` | Surface styles + minimal reset |
| `@sofronzz/sekar-ui/utilities.css` | Compiled Tailwind utilities for component classes |

## Theme modes

- **Light (default)** — `:root` and `[data-sekar-theme="light"]`.
- **Dark** — `[data-sekar-theme="dark"]` overrides semantic color variables.
- **System** — `[data-sekar-theme="system"]` follows `prefers-color-scheme: dark`.

All legacy `--k-*` variable names are preserved. Dark mode only overrides semantic
color tokens; primitives (radius, spacing, typography, shadows, motion, focus ring,
z-index, component aliases) stay shared.

```css
/* Light is the default; opt into dark by setting the attribute: */
html[data-sekar-theme="dark"] { }
```

## Token groups

- `color` — semantic palette, light and dark variants
  - surfaces: `--k-color-bg`, `--k-color-bg-alt`, `--k-color-surface`, `--k-color-surface-alt`, `--k-color-surface-inset`
  - text/borders: `--k-color-text`, `--k-color-text-muted`, `--k-color-border`, `--k-color-border-strong`, `--k-color-border-subtle`, `--k-color-shadow`
  - accent: `--k-color-accent`, `--k-color-accent-strong`, `--k-color-accent-alt`, `--k-color-accent-soft`, `--k-color-accent-text`, `--k-color-accent-hover`, `--k-color-ring`
  - states: `--k-color-state-hover`, `--k-color-state-active`, `--k-color-state-selected`
  - statuses: `success*`, `warning*`, `danger*` (aliased by `error*`), `info*`
  - overlays/switch: `--k-color-overlay-backdrop`, `--k-color-switch-on-bg`, `--k-color-switch-off-bg`, `--k-color-switch-thumb`
- `radius` — all 10px (including `full`)
- `space` — spacing scale, exposed to the Tailwind preset as `spacing`
- `font`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing` — typography
  (Fredoka display, Plus Jakarta Sans body)
- `pop` / `elevation` — hard offset shadows (`--k-pop-sm` … `--k-pop-xxl`);
  `--k-elevation-*` are aliases derived from `pop`
- `z` — z-index scale (`base`, `nav`, `overlay`, `modal`, `popover`, `tooltip`, `toast`)
- `motion` — duration (`fast`/`base`/`slow`) and easing (`standard`/`emphasized`)
- `focusRing` — ring width and offset
- `state` — disabled opacity
- `gradient` — accent gradients (`accent`, `accentSoft`)
- `palette` — raw color scale (`--k-palette-*`) for advanced consumers
- component aliases — `--k-button-*`, `--k-input-*`, `--k-dialog-*`, `--k-sheet-*`, `--k-data-table-*`, `--k-badge-*`, `--k-focus-*`

## Color highlights (light default)

| Token | Light | Dark |
| --- | --- | --- |
| `--k-color-bg` | `#fff8ec` | `#141021` |
| `--k-color-surface` | `#ffffff` | `#1f1a33` |
| `--k-color-surface-alt` | `#f3eeff` | `#2a2345` |
| `--k-color-text` | `#1b1530` | `#f7f3ff` |
| `--k-color-accent` | `#7c4dff` | `#7c4dff` |
| `--k-color-accent-soft` | `#f3eeff` | `#2b2148` |
| `--k-color-danger` | `#ff4d6d` | `#ff6b86` |

## Surface classes

- `.k-panel` — primary panel with `pop-md` shadow
- `.k-panel-alt` — secondary panel
- `.k-panel-inset` — inset area without shadow
- `.k-panel-glow` — elevated shadow variant
- `.k-prose` / `.k-editor-content` — rich text content styling (headings, lists, quote, code, images, tables)
- `.k-editor-quill`, `.k-editor-tinymce`, `.k-editor-summernote` — wrapper utilities for third-party editors

## Styling rules

1. Use tokens/utilities from the Tailwind preset — no hardcoded colors/shadows.
2. Use `.k-panel*` for surfaces; no glass/blur/translucent gradients.
3. One accent only (`--k-color-accent*`).
4. Radius is 10px everywhere.
5. Prefer semantic tokens; never reference primitive palette values directly in components.
6. Ensure both light and dark palettes keep AA contrast for text pairs.

## Consumer customization

Developers can override any `--k-*` variable in CSS or via `SekarProvider`
(including fonts, accent, surfaces, semantic status colors, radius, shadow).
See [`packages/ui/README.md`](../packages/ui/README.md#theming).
