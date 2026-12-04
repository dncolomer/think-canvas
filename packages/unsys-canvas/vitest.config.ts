import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "roughjs/bin/rough": path.resolve(__dirname, "../../node_modules/roughjs/bin/rough.js"),
    },
  },
});
