# Localization

Sekar ships built-in message catalogs for **`en-US`** and **`id-ID`**, plus
locale-aware `Intl` formatting helpers. Components fall back to `en-US` when no
provider is mounted, so existing apps need no changes.

## Quick start

```tsx
import { SekarLocaleProvider } from "@sofronzz/sekar-ui";

<SekarLocaleProvider locale="id-ID">
  <App />
</SekarLocaleProvider>;
```

`SekarLocaleProvider` renders a `display: contents` wrapper carrying
`data-sekar-locale` and `dir`, so direction/CSS logical properties inherit
without affecting layout and SSR output is already localized.

## Message overrides

Pass a partial catalog to override individual strings while keeping the rest of
the locale defaults:

```tsx
<SekarLocaleProvider
  locale="id-ID"
  messages={{
    common: { close: "Tutup dialog" },
    dataTable: { noData: "Belum ada data" },
  }}
>
  <App />
</SekarLocaleProvider>
```

Overrides deep-merge; arrays (calendar months/weekdays) and functions
(`showing`, `all`, `filterAria`) are replaced as a whole.

Precedence: **component props** (`labels`, `messages`, `closeLabel`, …) >
**provider messages** > **locale catalog defaults**.

## Supported surface

Localized out of the box: DateInput (months, weekdays, week start, nav labels),
TimeInput (hour/minute labels), Combobox, DataTable, Pagination, Toast,
RichTextEditor (toolbar, link panel), Dialog, Sheet, Alert, FileUpload, Carousel,
Charts, Tabs, MetricCard, Spinner, and CodeBlock.

Calendar metadata is locale-aware:

| Locale | First week day | Time format | Month example |
| --- | --- | --- | --- |
| `en-US` | Sunday (0) | `12h` | January |
| `id-ID` | Monday (1) | `24h` | Januari |

## Formatting helpers

```tsx
import { useSekarLocale } from "@sofronzz/sekar-ui";

function Invoice({ amount, date }: { amount: number; date: Date }) {
  const locale = useSekarLocale();
  return (
    <span>
      {locale.date.formatDate(date)} —{" "}
      {locale.number.formatCurrency(amount, "IDR")}
    </span>
  );
}
```

Available on the locale context (`useSekarLocale()` / `createSekarLocale()`):

- `locale` — BCP-47 tag
- `dir` — `"ltr" | "rtl"` (auto-detected for `ar`, `he`, `fa`, `ur`, … and
  overridable via the `dir` prop)
- `messages` — resolved catalog
- `date`: `formatDate`, `formatDateTime`, `formatTime`, `formatRelativeTime`,
  `firstDayOfWeek`, `months`, `weekdaysShort`, `weekdaysLong`, `timeFormat`
- `number`: `formatNumber`, `formatCurrency`, `formatPercent`, `formatCompact`

The helpers are pure and safe to use outside React via
`createSekarLocale("id-ID")`.

## RTL

`dir` is derived from the locale language (`ar-EG` → `rtl`). Pass
`dir="ltr"`/`dir="rtl"` to force a direction. Use CSS logical properties
(`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) in consumer layouts; new
Sekar components follow the same direction-aware approach.

## Adding a locale

1. Add a catalog in `packages/react/src/localization/messages.ts` implementing
   `SekarMessages`.
2. Map the locale tag in `resolveMessages()` in
   `packages/react/src/localization/index.tsx`.
3. Add tests covering formatting, calendar metadata, and key component labels.
