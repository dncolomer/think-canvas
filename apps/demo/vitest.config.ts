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
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "unsys-canvas/core": path.resolve(__dirname, "../../packages/unsys-canvas/dist/core.js"),
      "unsys-canvas": path.resolve(__dirname, "../../packages/unsys-canvas/dist/index.js"),
    },
  },
});
