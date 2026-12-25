import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export default defineConfig({
  root: packageRoot,
  esbuild: { jsx: "automatic" },
  server: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
});
