"use client";

import * as React from "react";
import { deriveAccentTokens } from "./color";

/**
 * Theme tokens that users can override.
 *
 * Every value is mapped to `--k-*` CSS variables on `:root`, so Sekar
 * components follow automatically without changing any class names.
 *
 * When `accent` is provided, the derived tokens (`accentStrong`, `accentAlt`,
 * `accentSoft`, `accentHover`, `accentText`, `ring`, `switchOnBg`) are computed
 * automatically unless explicitly overridden.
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
  /** Darker accent color (text on soft background). */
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
  /** Pop shadow color. */
  shadow?: string;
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
  shadow: "--k-color-shadow",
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

/**
 * Convert a theme object into a `--k-*` CSS variable map.
 *
 * When `theme.accent` is provided, derived accent tokens that are not
 * explicitly set come from {@link deriveAccentTokens} so the palette stays
 * harmonious.
 */
export function themeToCssVars(theme: SekarTheme): Record<string, string> {
  const vars: Record<string, string> = {};
  const derived = theme.accent
    ? deriveAccentTokens(theme.accent, {
        background: theme.background,
        ink: theme.text,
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
 * Build a complete theme object from a single primary color.
 *
 * Derived accent tokens are computed automatically, then extra fields in
 * `theme` (font, radius, surface, etc.) override the defaults.
 *
 * @param theme Theme with at least `accent`.
 * @returns Theme ready to pass to `<SekarProvider theme={...} />`.
 */
export function createSekarTheme(
  theme: SekarTheme & { accent: string },
): SekarTheme {
  const derived = deriveAccentTokens(theme.accent, {
    background: theme.background,
    ink: theme.text,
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
}

/** Active providers in mount order; the last entry wins for shared variables. */
const appliedThemes: AppliedTheme[] = [];
/** Original inline values of every CSS variable touched by a provider. */
const originalVarValues = new Map<string, string>();
const touchedVars = new Set<string>();
let nextProviderId = 0;

/**
 * Recompute the merged theme variables on `document.documentElement`.
 *
 * Nested providers compose in mount order, and variables are restored to
 * their original inline value once no provider defines them — so providers
 * can unmount in any order without leaking stale values.
 */
function applyProviderThemes(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const merged: Record<string, string> = {};
  for (const entry of appliedThemes) Object.assign(merged, entry.vars);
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

  if (appliedThemes.length === 0) touchedVars.clear();
}

/**
 * Optional provider to override the Sekar theme from JS/JSX.
 *
 * Applies tokens as CSS variables on `document.documentElement` and restores
 * them on unmount. Without a provider, the default Sekar theme is used.
 *
 * Providers compose in mount order: a nested provider overrides its ancestors,
 * and unmounting it restores the parent theme regardless of order. The effect
 * is SSR-safe (it never runs during server rendering and emits no
 * `useLayoutEffect` warning); for flash-free theming on the server, emit the
 * same `--k-*` variables from `themeToCssVars()` in your root markup/stylesheet.
 */
export function SekarProvider({
  theme,
  children,
}: {
  theme?: SekarTheme;
  children: React.ReactNode;
}) {
  const vars = React.useMemo(() => (theme ? themeToCssVars(theme) : null), [theme]);
  const signature = React.useMemo(
    () => (vars ? JSON.stringify(Object.entries(vars).sort(([a], [b]) => a.localeCompare(b))) : ""),
    [vars],
  );
  const idRef = React.useRef<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!vars) return;
    if (idRef.current === null) idRef.current = ++nextProviderId;
    const id = idRef.current;
    const existing = appliedThemes.findIndex((entry) => entry.id === id);
    if (existing >= 0) appliedThemes[existing] = { id, vars };
    else appliedThemes.push({ id, vars });
    applyProviderThemes();

    return () => {
      const index = appliedThemes.findIndex((entry) => entry.id === id);
      if (index >= 0) appliedThemes.splice(index, 1);
      applyProviderThemes();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return <>{children}</>;
}

export { deriveAccentTokens };
