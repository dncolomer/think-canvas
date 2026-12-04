/** Set at build time for GitHub Pages (`/unsys-canvas`). Empty in local `next dev`. */
export function publicBasePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH || "";
}

export function withPublicBase(path: string): string {
  const base = publicBasePath();
  if (!path.startsWith("/")) return path;
  return `${base}${path}`;
}
