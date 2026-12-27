import { existsSync, mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distEntry = resolve(root, "packages/ui/dist/index.js");
const distStyles = resolve(root, "packages/ui/dist/styles.css");

if (!existsSync(distEntry)) {
  console.error("Consumer check requires a build first (packages/ui/dist/index.js missing).");
  process.exit(1);
}

// 1. TypeScript consumer typecheck against the published declaration file.
const tsc = resolve(root, "node_modules/.bin/tsc");
const tscResult = spawnSync(tsc, ["-p", "tests/consumer/tsconfig.json", "--noEmit"], {
  cwd: root,
  stdio: "inherit",
});
if (tscResult.status !== 0) {
  console.error("Consumer TypeScript check failed.");
  process.exit(1);
}

const aliasPlugin = {
  name: "sekar-dist-alias",
  setup(pluginBuild) {
    pluginBuild.onResolve({ filter: /^@sofronzz\/sekar-ui$/ }, () => ({
      path: distEntry,
    }));
    pluginBuild.onResolve({ filter: /^@sofronzz\/sekar-ui\/styles\.css$/ }, () => ({
      path: distStyles,
    }));
  },
};

const outdir = resolve(root, "tmp/consumer");
rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

// 2. Bundle the consumer app against the built dist (simulates Vite/esbuild consumers).
const appResult = await build({
  entryPoints: [resolve(root, "tests/consumer/src/main.tsx")],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  outdir,
  entryNames: "app",
  write: false,
  loader: { ".woff": "file", ".woff2": "file", ".ttf": "file" },
  assetNames: "fonts/[name]",
  external: ["react", "react-dom", "react-dom/client", "react/jsx-runtime"],
  plugins: [aliasPlugin],
  logLevel: "warning",
  absWorkingDir: root,
});

const outputs = appResult.outputFiles ?? [];
const jsOutput = outputs.find((file) => /\.js$/.test(file.path));
const cssOutput = outputs.find((file) => /\.css$/.test(file.path));
if (!jsOutput || jsOutput.contents.length === 0) {
  console.error("Consumer bundle did not produce a JS output.");
  process.exit(1);
}
if (!cssOutput || cssOutput.contents.length === 0) {
  console.error("Consumer bundle did not include the packaged stylesheet.");
  process.exit(1);
}
console.log(
  `Consumer bundle OK (app.js ${(jsOutput.contents.length / 1024).toFixed(1)} kB gzip-free output, styles.css ${(cssOutput.contents.length / 1024).toFixed(1)} kB)`,
);

// 3. Tree-shaking probe: importing only Button must not pull in DataTable.
const shakeResult = await build({
  stdin: {
    contents: 'import { Button } from "@sofronzz/sekar-ui"; export { Button };',
    resolveDir: root,
    loader: "tsx",
  },
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  write: false,
  external: ["react", "react-dom", "react-dom/client", "react/jsx-runtime"],
  plugins: [aliasPlugin],
  logLevel: "warning",
  absWorkingDir: root,
});
const shakeJs = shakeResult.outputFiles?.[0];
if (!shakeJs) {
  console.error("Tree-shaking probe produced no output.");
  process.exit(1);
}
const shakeCode = shakeJs.text;
if (/data-slot["']?\s*:\s*["']data-table["']/.test(shakeCode)) {
  console.error("Tree-shaking failed: Button-only import still includes DataTable code.");
  process.exit(1);
}
console.log(
  `Tree-shaking OK (Button-only bundle ${(shakeJs.contents.length / 1024).toFixed(1)} kB, no DataTable).`,
);
