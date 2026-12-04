import path from "node:path";
import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: { index: "src/index.ts" },
    format: ["esm"],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    treeshake: true,
    external: ["react", "react-dom", "@excalidraw/excalidraw", "katex"],
    esbuildOptions(options) {
      options.alias = { "@": path.resolve(__dirname, "src") };
      options.banner = { js: '"use client";' };
    },
  },
  {
    entry: { core: "src/core.ts" },
    format: ["esm"],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false,
    treeshake: true,
    esbuildOptions(options) {
      options.alias = { "@": path.resolve(__dirname, "src") };
    },
  },
]);
