/**
 * Sekar token generator.
 *
 * Reads the layered token sources:
 *   src/primitives.tokens.json  — scales, motion, focus, z-index, raw palette
 *   src/semantic.tokens.json    — semantic colors for the light & dark themes
 *   src/components.tokens.json  — component-level token aliases
 *
 * Generates:
 *   dist/base.css + dist/tokens.css (CSS variables, light + dark + system)
 *   dist/index.js + dist/index.d.ts (typed token map)
 *   dist/tailwind-preset.js
 *
 * Backward compatibility: every legacy `--k-*` variable keeps its name; the
 * default theme stays light, dark tokens apply through `[data-sekar-theme="dark"]`
 * and `[data-sekar-theme="system"]` (prefers-color-scheme).
 *
 * Run: node packages/tokens/scripts/build.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const dist = resolve(root, "dist");
mkdirSync(dist, { recursive: true });

const readJson = (name) =>
  JSON.parse(readFileSync(resolve(root, "src", name), "utf8"));

const primitives = readJson("primitives.tokens.json");
const semantic = readJson("semantic.tokens.json");
const components = readJson("components.tokens.json");

/** camelCase -> kebab-case (sizeXs -> size-xs). */
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const indent = (text, spaces) =>
  text
    .split("\n")
    .map((line) => `${" ".repeat(spaces)}${line}`)
    .join("\n");

/** Primitive groups emitted as `--k-<group>-<key>`. */
const PRIMITIVE_GROUPS = [
  "radius",
  "space",
  "font",
  "fontSize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
  "z",
  "pop",
  "motion",
  "focusRing",
  "state",
  "gradient",
];

/** Legacy elevation aliases keep working, derived from the single `pop` source. */
const ELEVATION_ALIASES = { "1": "sm", "2": "md", "3": "lg", "4": "xl", panel: "md" };

/** Render CSS declarations for the non-color primitive groups. */
function primitiveDecls() {
  const lines = [];
  for (const group of PRIMITIVE_GROUPS) {
    for (const [k, v] of Object.entries(primitives[group] ?? {})) {
      lines.push(`  --k-${kebab(group)}-${kebab(k)}: ${v};`);
    }
  }
  for (const [k, source] of Object.entries(ELEVATION_ALIASES)) {
    lines.push(`  --k-elevation-${kebab(k)}: var(--k-pop-${kebab(source)});`);
  }
  for (const [name, value] of Object.entries(primitives.palette ?? {})) {
    if (value && typeof value === "object") {
      for (const [shade, hex] of Object.entries(value)) {
        lines.push(`  --k-palette-${kebab(name)}-${kebab(shade)}: ${hex};`);
      }
    } else {
      lines.push(`  --k-palette-${kebab(name)}: ${value};`);
    }
  }
  return lines.join("\n");
}

/** Render CSS declarations for one semantic color palette. */
function colorDecls(palette) {
  return Object.entries(palette)
    .map(([k, v]) => `  --k-color-${kebab(k)}: ${v};`)
    .join("\n");
}

/** Render CSS declarations for component-level token aliases. */
function componentDecls() {
  const lines = [];
  for (const [group, tokens] of Object.entries(components)) {
    for (const [k, v] of Object.entries(tokens)) {
      lines.push(`  --k-${kebab(group)}-${kebab(k)}: ${v};`);
    }
  }
  return lines.join("\n");
}

const lightBlock = `:root,
[data-sekar-theme="light"] {
  color-scheme: light;
${primitiveDecls()}
${colorDecls(semantic.light)}
${componentDecls()}
}`;

const darkBlock = `[data-sekar-theme="dark"] {
  color-scheme: dark;
${colorDecls(semantic.dark)}
}`;

const systemBlock = `@media (prefers-color-scheme: dark) {
  [data-sekar-theme="system"] {
    color-scheme: dark;
${indent(colorDecls(semantic.dark), 4)}
  }
}`;

const baseCss = `/* Sekar tokens (light + dark + system) — generated, do not edit manually */
${lightBlock}

${darkBlock}

${systemBlock}
`;

const tokensCss = baseCss;

writeFileSync(resolve(dist, "base.css"), baseCss);
writeFileSync(resolve(dist, "tokens.css"), tokensCss);

// --- Typed map (index.js + index.d.ts) ---
const TYPED_GROUPS = [
  "radius",
  "space",
  "font",
  "fontSize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
  "z",
  "elevation",
  "pop",
  "motion",
  "focusRing",
  "state",
  "gradient",
];

const groupKeys = {};
for (const group of TYPED_GROUPS) {
  if (group === "elevation") groupKeys[group] = Object.keys(ELEVATION_ALIASES);
  else groupKeys[group] = Object.keys(primitives[group] ?? {});
}
groupKeys.color = Object.keys(semantic.light);

const kObject = {};
for (const [group, keys] of Object.entries(groupKeys)) {
  kObject[group] = Object.fromEntries(
    keys.map((key) => [key, `var(--k-${kebab(group)}-${kebab(key)})`]),
  );
}

writeFileSync(
  resolve(dist, "index.js"),
  `/* Sekar typed token map — generated */\nexport const k = ${JSON.stringify(kObject, null, 2)};\n`,
);

const dtsGroups = Object.entries(groupKeys)
  .map(([group, keys]) => {
    const fields = keys
      .map((key) => `    ${JSON.stringify(key)}: string;`)
      .join("\n");
    return `  ${JSON.stringify(group)}: {\n${fields}\n  };`;
  })
  .join("\n");

writeFileSync(
  resolve(dist, "index.d.ts"),
  `/* Sekar typed token map — generated */\nexport declare const k: {\n${dtsGroups}\n};\n`,
);

// --- Tailwind preset ---
const v = (name) => `var(${name})`;
const c = (key) => v(`--k-color-${kebab(key)}`);

const fontSize = Object.fromEntries(
  Object.entries(primitives.fontSize).map(([key, size]) => [
    key,
    [size, { lineHeight: primitives.lineHeight[key] ?? "1.5" }],
  ]),
);

const fontWeight = Object.fromEntries(
  Object.entries(primitives.fontWeight).map(([key, value]) => [
    key,
    value,
  ]),
);

const letterSpacing = Object.fromEntries(
  Object.keys(primitives.letterSpacing).map((key) => [
    key,
    v(`--k-letter-spacing-${kebab(key)}`),
  ]),
);

const spacing = Object.fromEntries(
  Object.keys(primitives.space).map((key) => [
    key,
    v(`--k-space-${kebab(key)}`),
  ]),
);

const motionDurations = Object.fromEntries(
  Object.entries(primitives.motion)
    .filter(([key]) => key.startsWith("duration-"))
    .map(([key]) => [
      key.replace(/^duration-/, ""),
      v(`--k-motion-${kebab(key)}`),
    ]),
);

const motionEasings = Object.fromEntries(
  Object.entries(primitives.motion)
    .filter(([key]) => key.startsWith("easing-"))
    .map(([key]) => [
      key.replace(/^easing-/, ""),
      v(`--k-motion-${kebab(key)}`),
    ]),
);

const preset = {
  content: [],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: c("bg"), alt: c("bgAlt") },
        surface: {
          DEFAULT: c("surface"),
          alt: c("surfaceAlt"),
          inset: c("surfaceInset"),
        },
        border: {
          DEFAULT: c("border"),
          strong: c("borderStrong"),
          subtle: c("borderSubtle"),
        },
        content: {
          DEFAULT: c("text"),
          muted: c("textMuted"),
        },
        accent: {
          DEFAULT: c("accent"),
          strong: c("accentStrong"),
          alt: c("accentAlt"),
          soft: c("accentSoft"),
          hover: c("accentHover"),
          fg: c("accentText"),
        },
        state: {
          hover: c("stateHover"),
          active: c("stateActive"),
          selected: c("stateSelected"),
        },
        lav: c("lav"),
        pink: c("pink"),
        gold: c("gold"),
        star: c("star"),
        success: c("success"),
        "success-soft": c("successSoft"),
        "success-text": c("successText"),
        warning: c("warning"),
        "warning-soft": c("warningSoft"),
        "warning-text": c("warningText"),
        danger: c("danger"),
        "danger-soft": c("dangerSoft"),
        "danger-text": c("dangerText"),
        error: c("error"),
        "error-soft": c("errorSoft"),
        "error-text": c("errorText"),
        info: c("info"),
        "info-soft": c("infoSoft"),
        "info-text": c("infoText"),
        ring: c("ring"),
        backdrop: c("overlayBackdrop"),
        switch: {
          on: c("switchOnBg"),
          off: c("switchOffBg"),
          thumb: c("switchThumb"),
        },
      },
      spacing,
      borderRadius: {
        xs: v("--k-radius-xs"),
        sm: v("--k-radius-sm"),
        md: v("--k-radius-md"),
        lg: v("--k-radius-lg"),
        xl: v("--k-radius-xl"),
        "2xl": v("--k-radius-2xl"),
        "3xl": v("--k-radius-3xl"),
        full: v("--k-radius-full"),
      },
      boxShadow: {
        e1: v("--k-pop-sm"),
        e2: v("--k-pop-md"),
        e3: v("--k-pop-lg"),
        e4: v("--k-pop-xl"),
        panel: v("--k-pop-md"),
        "pop-sm": v("--k-pop-sm"),
        "pop-md": v("--k-pop-md"),
        "pop-lg": v("--k-pop-lg"),
        "pop-xl": v("--k-pop-xl"),
        "pop-xxl": v("--k-pop-xxl"),
      },
      fontFamily: {
        sans: v("--k-font-sans"),
        display: v("--k-font-display"),
        pixel: v("--k-font-pixel"),
        metric: v("--k-font-metric"),
        mono: v("--k-font-mono"),
      },
      fontSize,
      fontWeight,
      letterSpacing,
      transitionDuration: motionDurations,
      transitionTimingFunction: motionEasings,
      opacity: {
        disabled: v("--k-state-disabled-opacity"),
      },
      backgroundImage: {
        "gradient-accent": v("--k-gradient-accent"),
        "gradient-accent-soft": v("--k-gradient-accent-soft"),
      },
      zIndex: {
        base: v("--k-z-base"),
        nav: v("--k-z-nav"),
        overlay: v("--k-z-overlay"),
        modal: v("--k-z-modal"),
        popover: v("--k-z-popover"),
        tooltip: v("--k-z-tooltip"),
        toast: v("--k-z-toast"),
      },
    },
  },
};

writeFileSync(
  resolve(dist, "tailwind-preset.js"),
  `/* Sekar Tailwind preset — generated */\nimport animate from "tailwindcss-animate";\n/** @type {import('tailwindcss').Config} */\nconst preset = ${JSON.stringify(
    preset,
    null,
    2,
  )};\npreset.plugins = [animate];\n\nexport default preset;\n`,
);

console.log("Sekar tokens generated →", dist);
