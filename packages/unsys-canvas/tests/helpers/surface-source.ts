import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "../../src");

export function readRepo(rel: string): string {
  return readFileSync(join(ROOT, rel), "utf8");
}

export function readExcalidrawSurface(): string {
  const dir = join(ROOT, "components/excalidraw-canvas");
  const parts = [readRepo("components/ExcalidrawCanvas.tsx"), readRepo("UnsysCanvas.tsx")];
  for (const name of readdirSync(dir).sort()) {
    if (name.endsWith(".ts") || name.endsWith(".tsx")) {
      parts.push(readFileSync(join(dir, name), "utf8"));
    }
  }
  return parts.join("\n");
}
