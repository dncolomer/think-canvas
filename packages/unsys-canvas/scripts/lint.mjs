#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../src", import.meta.url).pathname;
const FORBIDDEN = [
  /supabase/i,
  /@supabase/,
  /embeddings?/i,
  /proof of work/i,
  /uncertain systems/i,
  /helios/i,
];

const errors = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(ts|tsx|css)$/.test(name)) continue;
    const text = readFileSync(full, "utf8");
    for (const pattern of FORBIDDEN) {
      if (pattern.test(text)) {
        errors.push(`${full}: matches ${pattern}`);
      }
    }
  }
}

walk(ROOT);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("unsys-canvas lint: no forbidden product couplings");
