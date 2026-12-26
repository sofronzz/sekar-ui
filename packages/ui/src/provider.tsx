"use client";

import * as React from "react";
import { deriveAccentTokens } from "./color";

/** Theme mode supported by `SekarProvider`. */
export type SekarThemeMode = "light" | "dark" | "system";

/**
 * Theme tokens that users can override.
 *
 * Every value is mapped to `--k-*` CSS variables on `:root` (or a local scope),
 * so Sekar components follow automatically without changing any class names.
 *
 * When `accent` is provided, the derived tokens (`accentStrong`, `accentAlt`,
 * `accentSoft`, `accentHover`, `accentText`, `ring`, `switchOnBg`) are computed
 * automatically unless explicitly overridden. Dark mode uses the dark semantic
 * palette for contrast/background derivation.
 */
export interface SekarTheme {
  /** Font for headings/display (default: Fredoka). */
  fontDisplay?: string;
  /** Font for body/UI (default: Plus Jakarta Sans Variable). */
  fontBody?: string;
  /** Monospace font. */
  fontMono?: string;
  /** Main accent color (primary). */
  accent?: string;
  /** Lighter accent color (hover/highlight). */
  accentStrong?: string;
  /** Accent color used as text on soft backgrounds. */
  accentAlt?: string;
  /** Soft background for the accent. */
  accentSoft?: string;
  /** Text color on a solid accent. */
  accentText?: string;
  /** Accent color on hover (derived from `accent` by default). */
  accentHover?: string;
  /** Focus ring color (default `accent`). */
  ring?: string;
  /** Switch background when on (default `accent`). */
  switchOnBg?: string;
  /** Switch background when off. */
  switchOffBg?: string;
  /** Switch thumb color. */
  switchThumb?: string;
  /** Page background. */
  background?: string;
  /** Primary panel/card color. */
  surface?: string;
  /** Secondary panel color. */
  surfaceAlt?: string;
  /** Inset area color. */
  surfaceInset?: string;
  /** Primary text color. */
  text?: string;
  /** Muted text color. */
  textMuted?: string;
  /** Border color. */
  border?: string;
  /** Strong/ink border color. */
  borderStrong?: string;
  /** Subtle border color. */
  borderSubtle?: string;
  /** Pop shadow color. */
  shadow?: string;
  /** Interactive hover surface. */
  stateHover?: string;
  /** Interactive active/pressed surface. */
  stateActive?: string;
  /** Selected item surface. */
  stateSelected?: string;
  /** Modal overlay backdrop color. */
  overlayBackdrop?: string;
  /** Decorative lavender accent. */
  lav?: string;
  /** Decorative pink accent. */
  pink?: string;
  /** Decorative gold accent. */
  gold?: string;
  /** Success tone. */
  success?: string;
  /** Success soft background. */
  successSoft?: string;
  /** Success text on soft background. */
  successText?: string;
  /** Warning tone. */
  warning?: string;
  /** Warning soft background. */
  warningSoft?: string;
  /** Warning text on soft background. */
  warningText?: string;
  /** Danger tone. */
  danger?: string;
  /** Danger soft background. */
  dangerSoft?: string;
  /** Danger text on soft background. */
  dangerText?: string;
  /** Info tone. */
  info?: string;
  /** Info soft background. */
  infoSoft?: string;
  /** Info text on soft background. */
  infoText?: string;
  /** Global radius (number in px or CSS length). */
  radius?: number | string;
}

const RADIUS_KEYS = [
  "--k-radius-xs",
  "--k-radius-sm",
  "--k-radius-md",
  "--k-radius-lg",
  "--k-radius-xl",
  "--k-radius-2xl",
  "--k-radius-3xl",
  "--k-radius-full",
];

const THEME_VARS: Record<Exclude<keyof SekarTheme, "radius">, string> = {
  fontDisplay: "--k-font-display",
  fontBody: "--k-font-sans",
  fontMono: "--k-font-mono",
  accent: "--k-color-accent",
  accentStrong: "--k-color-accent-strong",
  accentAlt: "--k-color-accent-alt",
  accentSoft: "--k-color-accent-soft",
  accentText: "--k-color-accent-text",
  accentHover: "--k-color-accent-hover",
  ring: "--k-color-ring",
  switchOnBg: "--k-color-switch-on-bg",
  switchOffBg: "--k-color-switch-off-bg",
  switchThumb: "--k-color-switch-thumb",
  background: "--k-color-bg",
  surface: "--k-color-surface",
  surfaceAlt: "--k-color-surface-alt",
  surfaceInset: "--k-color-surface-inset",
  text: "--k-color-text",
  textMuted: "--k-color-text-muted",
  border: "--k-color-border",
  borderStrong: "--k-color-border-strong",
  borderSubtle: "--k-color-border-subtle",
  shadow: "--k-color-shadow",
  stateHover: "--k-color-state-hover",
  stateActive: "--k-color-state-active",
  stateSelected: "--k-color-state-selected",
  overlayBackdrop: "--k-color-overlay-backdrop",
  lav: "--k-color-lav",
  pink: "--k-color-pink",
  gold: "--k-color-gold",
  success: "--k-color-success",
  successSoft: "--k-color-success-soft",
  successText: "--k-color-success-text",
  warning: "--k-color-warning",
  warningSoft: "--k-color-warning-soft",
  warningText: "--k-color-warning-text",
  danger: "--k-color-danger",
  dangerSoft: "--k-color-danger-soft",
  dangerText: "--k-color-danger-text",
  info: "--k-color-info",
  infoSoft: "--k-color-info-soft",
  infoText: "--k-color-info-text",
};

/** Theme keys recomputed from `accent` when not explicitly set. */
const DERIVED_FROM_ACCENT = [
  "accentStrong",
  "accentAlt",
  "accentSoft",
  "accentHover",
  "accentText",
  "ring",
  "switchOnBg",
] as const;

/** Options for theme-to-CSS conversion. */
export interface ThemeCssOptions {
  /** Mode used for default background/ink when deriving accent tokens. */
  mode?: SekarThemeMode;
}

/**
 * Convert a theme object into a `--k-*` CSS variable map.
 *
 * When `theme.accent` is provided, derived accent tokens that are not
 * explicitly set come from {@link deriveAccentTokens} so the palette stays
 * harmonious. In `dark` mode the dark background/ink defaults are used.
 *
 * @param theme Theme overrides.
 * @param options Optional mode context.
 * @returns Map of CSS variable name to value.
 */
export function themeToCssVars(
  theme: SekarTheme,
  options: ThemeCssOptions = {},
): Record<string, string> {
  const vars: Record<string, string> = {};
  const derived = theme.accent
    ? deriveAccentTokens(theme.accent, {
        background: theme.background,
        ink: theme.text,
        mode: options.mode === "dark" ? "dark" : "light",
      })
    : undefined;

  for (const [key, cssVar] of Object.entries(THEME_VARS)) {
    const explicit = theme[key as keyof typeof THEME_VARS];
    let value: string | undefined = explicit;
    if (!value && derived && (DERIVED_FROM_ACCENT as readonly string[]).includes(key)) {
      value = derived[key as keyof typeof derived];
    }
    if (value) vars[cssVar] = value;
  }

  if (theme.radius !== undefined) {
    const radius =
      typeof theme.radius === "number" ? `${theme.radius}px` : theme.radius;
    for (const key of RADIUS_KEYS) vars[key] = radius;
  }
  return vars;
}

/**
 * Serialize a theme into a CSS rule for server-side rendering.
 *
 * Emit this in a `<style>` tag in your document head to avoid a theme flash
 * before hydration (pairs with {@link getThemeInitScript} for mode persistence).
 *
 * @param theme Theme overrides.
 * @param selector CSS selector (default `:root`).
 * @param options Optional mode context.
 */
export function themeToCssText(
  theme: SekarTheme,
  selector = ":root",
  options: ThemeCssOptions = {},
): string {
  const vars = themeToCssVars(theme, options);
  const declarations = Object.entries(vars)
    .map(([key, value]) => `${key}:${value};`)
    .join("");
  return declarations ? `${selector}{${declarations}}` : "";
}

/**
 * Build a complete theme object from a single primary color.
 *
 * Derived accent tokens are computed automatically, then extra fields in
 * `theme` (font, radius, surface, etc.) override the defaults.
 *
 * @param theme Theme with at least `accent`.
 * @param options Optional mode context (`dark` derives against dark defaults).
 * @returns Theme ready to pass to `<SekarProvider theme={...} />`.
 */
export function createSekarTheme(
  theme: SekarTheme & { accent: string },
  options: ThemeCssOptions = {},
): SekarTheme {
  const derived = deriveAccentTokens(theme.accent, {
    background: theme.background,
    ink: theme.text,
    mode: options.mode === "dark" ? "dark" : "light",
  });
  const result: SekarTheme = { ...(derived ?? {}) };
  for (const [key, value] of Object.entries(theme)) {
    if (value !== undefined) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}

/**
 * Build an inline script that restores the persisted theme mode before paint.
 *
 * Put the result in a `<script>` tag in the document head (before the body
 * renders) to avoid theme flashes when using `mode="system"`/dark persistence.
 * The script reads `localStorage[storageKey]` and sets the theme attribute on
 * `<html>` when the stored value is `light`, `dark`, or `system`.
 *
 * @param options Storage key (default `"sekar-theme"`), default mode, attribute.
 * @returns Self-executing JavaScript snippet.
 */
export interface ThemeInitScriptOptions {
  storageKey?: string;
  defaultMode?: SekarThemeMode;
  attribute?: string;
}

export function getThemeInitScript(options: ThemeInitScriptOptions = {}): string {
  const storageKey = JSON.stringify(options.storageKey ?? "sekar-theme");
  const defaultMode = JSON.stringify(options.defaultMode ?? "light");
  const attribute = JSON.stringify(options.attribute ?? "data-sekar-theme");
  return `(function(){try{var m=localStorage.getItem(${storageKey});if(m!=="light"&&m!=="dark"&&m!=="system"){m=${defaultMode};}document.documentElement.setAttribute(${attribute},m);}catch(e){}})();`;
}

/**
 * Use `useLayoutEffect` in the browser and `useEffect` during server rendering.
 *
 * The environment check happens at call time so a server render performed in
 * an environment that also defines `window` still avoids the React
 * "useLayoutEffect does nothing on the server" warning.
 */
function useIsomorphicLayoutEffect(effect: React.EffectCallback, deps: React.DependencyList) {
  if (typeof window === "undefined") {
    React.useEffect(effect, deps);
  } else {
    React.useLayoutEffect(effect, deps);
  }
}

interface AppliedTheme {
  id: number;
  vars: Record<string, string>;
  mode?: SekarThemeMode;
}

/** Active providers in mount order; the last entry wins for shared variables. */
const appliedThemes: AppliedTheme[] = [];
/** Original inline values of every CSS variable touched by a provider. */
const originalVarValues = new Map<string, string>();
const touchedVars = new Set<string>();
let nextProviderId = 0;
let originalThemeAttribute: string | null = null;
let themeAttributeCaptured = false;

/**
 * Recompute the merged theme variables and mode attribute on `document.documentElement`.
 *
 * Nested providers compose in mount order, and variables/attributes are
 * restored to their original value once no provider defines them — so providers
 * can unmount in any order without leaking stale values.
 */
function applyProviderThemes(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const merged: Record<string, string> = {};
  let mode: SekarThemeMode | undefined;
  for (const entry of appliedThemes) {
    Object.assign(merged, entry.vars);
    if (entry.mode) mode = entry.mode;
  }
  for (const key of Object.keys(merged)) touchedVars.add(key);

  for (const key of touchedVars) {
    if (!originalVarValues.has(key)) {
      originalVarValues.set(key, root.style.getPropertyValue(key));
    }
    const value = merged[key];
    if (value !== undefined) {
      root.style.setProperty(key, value);
    } else {
      const original = originalVarValues.get(key) ?? "";
      if (original) root.style.setProperty(key, original);
      else root.style.removeProperty(key);
    }
  }

  if (mode) {
    if (!themeAttributeCaptured) {
      originalThemeAttribute = root.getAttribute("data-sekar-theme");
      themeAttributeCaptured = true;
    }
    root.setAttribute("data-sekar-theme", mode);
  } else if (themeAttributeCaptured) {
    if (originalThemeAttribute) root.setAttribute("data-sekar-theme", originalThemeAttribute);
    else root.removeAttribute("data-sekar-theme");
    themeAttributeCaptured = false;
  }

  if (appliedThemes.length === 0) touchedVars.clear();
}

export interface SekarProviderProps {
  /** Theme overrides (accent, surfaces, fonts, radius, semantic colors). */
  theme?: SekarTheme;
  /**
   * Color mode. `system` follows `prefers-color-scheme`. When omitted the
   * provider leaves the document mode untouched (the default Sekar light
   * palette applies).
   */
  mode?: SekarThemeMode;
  /**
   * `document` (default) applies CSS variables on `document.documentElement`.
   * `local` renders an inline-scoped wrapper with `display: contents`, useful
   * for nested themes or islands — and SSR-rendered with no flash.
   */
  scope?: "document" | "local";
  children: React.ReactNode;
}

/**
 * Optional provider to override the Sekar theme and mode from JS/JSX.
 *
 * Document scope applies tokens as CSS variables on `document.documentElement`
 * and restores them on unmount. Providers compose in mount order: a nested
 * provider overrides its ancestors, and unmounting it restores the parent theme
 * regardless of order. The effect is SSR-safe (no `useLayoutEffect` warning);
 * for flash-free document theming on the server use {@link themeToCssText} and
 * {@link getThemeInitScript}. For scoped themes use `scope="local"`.
 */
function DocumentThemeProvider({
  vars,
  mode,
  signature,
  children,
}: {
  vars: Record<string, string> | null;
  mode?: SekarThemeMode;
  signature: string;
  children: React.ReactNode;
}) {
  const idRef = React.useRef<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!vars && !mode) return;
    if (idRef.current === null) idRef.current = ++nextProviderId;
    const id = idRef.current;
    const entry: AppliedTheme = { id, vars: vars ?? {}, mode };
    const existing = appliedThemes.findIndex((item) => item.id === id);
    if (existing >= 0) appliedThemes[existing] = entry;
    else appliedThemes.push(entry);
    applyProviderThemes();

    return () => {
      const index = appliedThemes.findIndex((item) => item.id === id);
      if (index >= 0) appliedThemes.splice(index, 1);
      applyProviderThemes();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return <>{children}</>;
}

/** Renders an inline-scoped theme wrapper (no document effect, SSR-safe). */
function LocalThemeProvider({
  vars,
  mode,
  children,
}: {
  vars: Record<string, string> | null;
  mode?: SekarThemeMode;
  children: React.ReactNode;
}) {
  return (
    <div
      data-sekar-scope=""
      data-sekar-theme={mode}
      style={{ ...(vars ?? {}), display: "contents" } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

export function SekarProvider({
  theme,
  mode,
  scope = "document",
  children,
}: SekarProviderProps) {
  const vars = React.useMemo(
    () => (theme ? themeToCssVars(theme, { mode }) : null),
    [theme, mode],
  );
  const signature = React.useMemo(
    () =>
      JSON.stringify({
        mode: mode ?? null,
        vars: vars
          ? Object.entries(vars).sort(([a], [b]) => a.localeCompare(b))
          : null,
      }),
    [vars, mode],
  );

  if (scope === "local") {
    return (
      <LocalThemeProvider vars={vars} mode={mode}>
        {children}
      </LocalThemeProvider>
    );
  }

  return (
    <DocumentThemeProvider vars={vars} mode={mode} signature={signature}>
      {children}
    </DocumentThemeProvider>
  );
}

export { deriveAccentTokens };
