import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distEntry = resolve(root, "packages/ui/dist/index.js");
const distCss = resolve(root, "packages/ui/dist/styles.css");
const limitsPath = resolve(root, "size-limits.json");
const checkMode = process.argv.includes("--check");

if (!existsSync(distEntry)) {
  console.error("Size report requires a build first (packages/ui/dist/index.js missing).");
  process.exit(1);
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;

const aliasPlugin = {
  name: "sekar-dist-alias",
  setup(pluginBuild) {
    pluginBuild.onResolve({ filter: /^@sofronzz\/sekar-ui$/ }, () => ({ path: distEntry }));
    pluginBuild.onResolve(
      { filter: /^@sofronzz\/sekar-ui\/styles\.css$/ },
      () => ({ path: distCss }),
    );
  },
};

async function bundleSize(imports, label) {
  const result = await build({
    stdin: { contents: imports, resolveDir: root, loader: "tsx" },
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2022",
    minify: true,
    write: false,
    external: ["react", "react-dom", "react-dom/client", "react/jsx-runtime"],
    plugins: [aliasPlugin],
    logLevel: "silent",
    absWorkingDir: root,
  });
  const js = result.outputFiles?.[0];
  if (!js) throw new Error(`no output for ${label}`);
  return { raw: js.contents.length, gzip: gzipSync(js.contents).length };
}

const metrics = {};
const indexJs = readFileSync(distEntry);
const stylesCss = readFileSync(distCss);
metrics["dist/index.js"] = { raw: indexJs.length, gzip: gzipSync(indexJs).length };
metrics["dist/styles.css"] = { raw: stylesCss.length, gzip: gzipSync(stylesCss).length };
metrics["bundle: button-only"] = await bundleSize(
  'import { Button } from "@sofronzz/sekar-ui"; export { Button };',
  "button",
);
metrics["bundle: data-table"] = await bundleSize(
  'import { DataTable } from "@sofronzz/sekar-ui"; export { DataTable };',
  "data-table",
);

console.log("Bundle size report:");
for (const [name, size] of Object.entries(metrics)) {
  console.log(`  ${name.padEnd(24)} ${kb(size.raw).padStart(10)} (${kb(size.gzip)} gzip)`);
}

if (checkMode) {
  if (!existsSync(limitsPath)) {
    console.error("size-limits.json not found; cannot enforce size thresholds.");
    process.exit(1);
  }
  const limits = JSON.parse(readFileSync(limitsPath, "utf8"));
  const failures = [];
  for (const [name, actual] of Object.entries(metrics)) {
    const limit = limits[name];
    if (!limit) continue;
    if (typeof limit.maxRaw === "number" && actual.raw > limit.maxRaw) {
      failures.push(
        `${name}: ${kb(actual.raw)} raw exceeds limit ${kb(limit.maxRaw)}`,
      );
    }
    if (typeof limit.maxGzip === "number" && actual.gzip > limit.maxGzip) {
      failures.push(
        `${name}: ${kb(actual.gzip)} gzip exceeds limit ${kb(limit.maxGzip)}`,
      );
    }
  }
  if (failures.length > 0) {
    console.error("Size budget exceeded:");
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log("Size budget check passed.");
}
