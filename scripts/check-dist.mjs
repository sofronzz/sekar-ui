import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const uiDir = resolve(root, "packages/ui");
const dist = resolve(uiDir, "dist");
const failures = [];

const check = (condition, message) => {
  if (!condition) failures.push(message);
};
const read = (path) => readFileSync(path, "utf8");

const requiredFiles = [
  "index.js",
  "index.d.ts",
  "styles.css",
  "tokens.css",
  "base.css",
  "utilities.css",
  "tailwind-preset.js",
  "tailwind-preset.d.ts",
];
for (const file of requiredFiles) {
  check(existsSync(resolve(dist, file)), `dist/${file} is missing`);
}

if (existsSync(resolve(dist, "index.js"))) {
  const js = read(resolve(dist, "index.js"));
  check(
    js.slice(0, 200).includes('"use client"'),
    'dist/index.js must start with the "use client" directive',
  );
  check(
    !/from\s+["']@sekar\/(react|icons|tokens|surface)["']/.test(js),
    "dist/index.js must not reference internal @sekar packages",
  );
  check(!js.includes("workspace:"), "dist/index.js must not contain workspace: references");
  check(js.includes('"data-slot"') && js.includes("button"), "dist/index.js missing expected component code");
}

if (existsSync(resolve(dist, "index.d.ts"))) {
  const dts = read(resolve(dist, "index.d.ts"));
  for (const name of [
    "Button",
    "DataTable",
    "SekarProvider",
    "DateCalendar",
    "CommandPalette",
    "DateRangePicker",
    "TreeView",
    "ResizablePanelGroup",
  ]) {
    check(dts.includes(name), `dist/index.d.ts missing type export for ${name}`);
  }
}

if (existsSync(resolve(dist, "styles.css"))) {
  const css = read(resolve(dist, "styles.css"));
  check(css.includes("@keyframes"), "dist/styles.css missing @keyframes");
  check(css.includes("--k-color-"), "dist/styles.css missing --k-* token variables");
  check(
    css.includes('[data-sekar-theme="dark"]'),
    "dist/styles.css missing dark theme selector",
  );
}

if (existsSync(resolve(dist, "tokens.css"))) {
  const tokens = read(resolve(dist, "tokens.css"));
  check(tokens.includes("--k-"), "dist/tokens.css missing --k-* variables");
  check(
    tokens.includes('[data-sekar-theme="dark"]'),
    "dist/tokens.css missing dark theme selector",
  );
  check(!tokens.includes("@tailwind utilities"), "dist/tokens.css should not include utilities");
}

if (existsSync(resolve(dist, "utilities.css"))) {
  const utilities = read(resolve(dist, "utilities.css"));
  check(utilities.length > 1000, "dist/utilities.css looks empty");
}

const pkgPath = resolve(uiDir, "package.json");
const pkg = JSON.parse(read(pkgPath));
check(Array.isArray(pkg.files) && pkg.files.includes("dist"), "package.json files must include dist");
check(!read(pkgPath).includes("workspace:"), "package.json must not contain workspace: protocol");
check(existsSync(resolve(uiDir, pkg.main)), `main target ${pkg.main} missing`);
check(existsSync(resolve(uiDir, pkg.module)), `module target ${pkg.module} missing`);
check(existsSync(resolve(uiDir, pkg.types)), `types target ${pkg.types} missing`);

const checkExportTarget = (target) => {
  if (typeof target === "string") {
    const path = resolve(uiDir, target);
    check(existsSync(path), `exports target ${target} is missing`);
    return;
  }
  if (target && typeof target === "object") {
    for (const value of Object.values(target)) checkExportTarget(value);
  }
};
for (const [subpath, target] of Object.entries(pkg.exports ?? {})) {
  checkExportTarget(target);
  if (subpath === ".") {
    const map = typeof target === "object" ? target : {};
    check(Boolean(map.types), 'exports["."] must declare "types"');
    check(Boolean(map.import || map.default), 'exports["."] must declare "import" or "default"');
  }
}

if (failures.length > 0) {
  console.error("Dist verification failed:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("Dist verification passed (artifacts, exports map, SSR directive, tokens, types).");
