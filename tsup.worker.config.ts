import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "server/worker.ts" },
  outDir: "dist/server",
  format: ["esm"],
  platform: "browser",
  target: "es2022",
  sourcemap: true,
  splitting: false,
  clean: true,
  noExternal: [/.*/],
});
