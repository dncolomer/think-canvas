import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: {
      XAI_API_KEY: "",
      AI_API_KEY: "",
    },
  },
  ssr: {
    noExternal: ["@excalidraw/excalidraw"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "roughjs/bin/rough": path.resolve(__dirname, "node_modules/roughjs/bin/rough.js"),
    },
  },
});
