"use client";

import * as React from "react";
import { enUS, idID, type SekarMessages } from "./messages";

/** Supported locale identifiers (any BCP-47 string is accepted). */
export type SekarLocale = "en-US" | "id-ID" | (string & {});

/** Text direction. */
export type SekarDirection = "ltr" | "rtl";

/** Deep partial used for locale message overrides. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends readonly unknown[]
      ? T[K]
      : T[K] extends object
        ? DeepPartial<T[K]>
        : T[K];
};

/** Date formatting helpers bound to a locale. */
export interface SekarDateHelpers {
  /** Format a date (default short numeric `dd/mm/yyyy` style). */
  formatDate: (
    value: Date | string | number,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  /** Format date + time (default medium date + short time). */
  formatDateTime: (
    value: Date | string | number,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  /** Format time (default 2-digit hour/minute per locale clock). */
  formatTime: (
    value: Date | string | number,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  /** Format a relative time value, e.g. `formatRelativeTime(-2, "day")`. */
  formatRelativeTime: (
    value: number,
    unit: Intl.RelativeTimeFormatUnit,
    options?: Intl.RelativeTimeFormatOptions,
  ) => string;
  /** First day of the week (0 = Sunday, 1 = Monday, …). */
  firstDayOfWeek: number;
  /** Full month names, January..December. */
  months: readonly string[];
  /** Short weekday names, Sunday..Saturday. */
  weekdaysShort: readonly string[];
  /** Long weekday names, Sunday..Saturday. */
  weekdaysLong: readonly string[];
  /** Preferred clock format. */
  timeFormat: "12h" | "24h";
}

/** Number formatting helpers bound to a locale. */
export interface SekarNumberHelpers {
  /** Format a number with locale separators. */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** Format a currency amount. */
  formatCurrency: (
    value: number,
    currency: string,
    options?: Intl.NumberFormatOptions,
  ) => string;
  /** Format a fraction as a percentage (`0.25` → `25%`). */
  formatPercent: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** Format a number in compact notation (`1200` → `1.2K`). */
  formatCompact: (value: number, options?: Intl.NumberFormatOptions) => string;
}

/** Resolved locale context value. */
export interface SekarLocaleContextValue {
  /** BCP-47 locale tag (e.g. `en-US`, `id-ID`). */
  locale: string;
  /** Text direction. */
  dir: SekarDirection;
  /** Resolved message catalog. */
  messages: SekarMessages;
  /** Date/time formatting helpers. */
  date: SekarDateHelpers;
  /** Number/currency formatting helpers. */
  number: SekarNumberHelpers;
}

const RTLS_LANGS = new Set(["ar", "he", "fa", "ur", "ps", "yi"]);

function defaultDirection(locale: string): SekarDirection {
  const lang = locale.split(/[-_]/)[0]?.toLowerCase() ?? "";
  return RTLS_LANGS.has(lang) ? "rtl" : "ltr";
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Recursively merge locale message overrides onto a base catalog.
 * Arrays and functions are replaced as a whole.
 */
function mergeMessages<T extends object>(base: T, override?: DeepPartial<T>): T {
  if (!override) return base;
  const baseRecord = base as unknown as Record<string, unknown>;
  const result: Record<string, unknown> = { ...baseRecord };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    if (value === undefined) continue;
    const baseValue = baseRecord[key];
    if (isPlainObject(baseValue) && isPlainObject(value)) {
      result[key] = mergeMessages(baseValue, value);
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

/** Pick the built-in catalog for a locale tag (falls back to `en-US`). */
export function resolveMessages(locale: SekarLocale): SekarMessages {
  const lower = locale.toLowerCase();
  if (lower === "id" || lower.startsWith("id-") || lower.startsWith("id_")) {
    return idID;
  }
  return enUS;
}

function safeLocale(locale: SekarLocale): string {
  try {
    new Intl.DateTimeFormat(locale);
    return locale;
  } catch {
    return "en-US";
  }
}

function toDate(value: Date | string | number): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Build a locale context value (messages + Intl formatting helpers).
 *
 * Exported so consumers/tests can create a locale value outside of a
 * `SekarLocaleProvider`.
 */
export function createSekarLocale(
  locale: SekarLocale = "en-US",
  options: {
    messages?: DeepPartial<SekarMessages>;
    dir?: SekarDirection;
  } = {},
): SekarLocaleContextValue {
  const tag = safeLocale(locale);
  const messages = mergeMessages(resolveMessages(locale), options.messages);
  const { calendar } = messages;

  const formatDate: SekarDateHelpers["formatDate"] = (value, opts) => {
    const date = toDate(value);
    if (!date) return "";
    try {
      return new Intl.DateTimeFormat(
        tag,
        opts ?? { day: "2-digit", month: "2-digit", year: "numeric" },
      ).format(date);
    } catch {
      return new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(date);
    }
  };

  const formatDateTime: SekarDateHelpers["formatDateTime"] = (value, opts) => {
    const date = toDate(value);
    if (!date) return "";
    try {
      return new Intl.DateTimeFormat(
        tag,
        opts ?? { dateStyle: "medium", timeStyle: "short" },
      ).format(date);
    } catch {
      return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    }
  };

  const formatTime: SekarDateHelpers["formatTime"] = (value, opts) => {
    const date = toDate(value);
    if (!date) return "";
    try {
      return new Intl.DateTimeFormat(
        tag,
        opts ?? {
          hour: "2-digit",
          minute: "2-digit",
          hour12: calendar.timeFormat === "12h",
        },
      ).format(date);
    } catch {
      return new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    }
  };

  const formatRelativeTime: SekarDateHelpers["formatRelativeTime"] = (
    value,
    unit,
    opts,
  ) => {
    try {
      return new Intl.RelativeTimeFormat(tag, { numeric: "auto", ...opts }).format(
        value,
        unit,
      );
    } catch {
      return `${value} ${unit}`;
    }
  };

  const formatNumber: SekarNumberHelpers["formatNumber"] = (value, opts) => {
    try {
      return new Intl.NumberFormat(tag, opts).format(value);
    } catch {
      return new Intl.NumberFormat("en-US", opts).format(value);
    }
  };

  const formatCurrency: SekarNumberHelpers["formatCurrency"] = (value, currency, opts) => {
    try {
      return new Intl.NumberFormat(tag, { style: "currency", currency, ...opts }).format(value);
    } catch {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        ...opts,
      }).format(value);
    }
  };

  const formatPercent: SekarNumberHelpers["formatPercent"] = (value, opts) => {
    try {
      return new Intl.NumberFormat(tag, { style: "percent", ...opts }).format(value);
    } catch {
      return new Intl.NumberFormat("en-US", { style: "percent", ...opts }).format(value);
    }
  };

  const formatCompact: SekarNumberHelpers["formatCompact"] = (value, opts) => {
    try {
      return new Intl.NumberFormat(tag, { notation: "compact", ...opts }).format(value);
    } catch {
      return new Intl.NumberFormat("en-US", { notation: "compact", ...opts }).format(value);
    }
  };

  return {
    locale,
    dir: options.dir ?? defaultDirection(locale),
    messages,
    date: {
      formatDate,
      formatDateTime,
      formatTime,
      formatRelativeTime,
      firstDayOfWeek: calendar.firstDayOfWeek,
      months: calendar.months,
      weekdaysShort: calendar.weekdaysShort,
      weekdaysLong: calendar.weekdaysLong,
      timeFormat: calendar.timeFormat,
    },
    number: {
      formatNumber,
      formatCurrency,
      formatPercent,
      formatCompact,
    },
  };
}

const DEFAULT_LOCALE_CONTEXT = createSekarLocale("en-US");

const SekarLocaleContext = React.createContext<SekarLocaleContextValue | null>(null);

/**
 * Access the active Sekar locale (messages + formatting helpers).
 *
 * Returns the default `en-US` locale when no `SekarLocaleProvider` is mounted,
 * so components work without any setup.
 */
export function useSekarLocale(): SekarLocaleContextValue {
  return React.useContext(SekarLocaleContext) ?? DEFAULT_LOCALE_CONTEXT;
}

export interface SekarLocaleProviderProps {
  /** Locale tag (e.g. `"en-US"`, `"id-ID"`). Default `"en-US"`. */
  locale?: SekarLocale;
  /** Partial message overrides merged onto the locale catalog. */
  messages?: DeepPartial<SekarMessages>;
  /** Text direction; defaults based on the language (RTL for ar/he/fa/ur/…). */
  dir?: SekarDirection;
  children: React.ReactNode;
}

/**
 * Provides localization to Sekar components.
 *
 * Renders a `display: contents` wrapper carrying `dir` and `data-sekar-locale`
 * so text direction/CSS logical properties inherit without affecting layout,
 * and SSR output is already localized.
 */
export function SekarLocaleProvider({
  locale = "en-US",
  messages,
  dir,
  children,
}: SekarLocaleProviderProps) {
  const value = React.useMemo(
    () => createSekarLocale(locale, { messages, dir }),
    [locale, messages, dir],
  );
  return (
    <SekarLocaleContext.Provider value={value}>
      <div data-sekar-locale={locale} dir={value.dir} style={{ display: "contents" }}>
        {children}
      </div>
    </SekarLocaleContext.Provider>
  );
}

export {
  enUS,
  idID,
  type SekarMessages,
  type SekarCalendarMessages,
  type SekarDataTableMessages,
  type SekarRichTextMessages,
  type SekarFileUploadMessages,
  type SekarChartMessages,
} from "./messages";
