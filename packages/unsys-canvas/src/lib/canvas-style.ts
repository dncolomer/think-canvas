/**
 * Prompt-built look for the 16rem session canvas sidebar.
 * Tokens restyle sidebar chrome. backgroundImage paints the topic card.
 */

export const UNSYS_CANVAS_STYLE_PROMPT_MAX = 2000;
export const UNSYS_CANVAS_STYLE_ASSET_LIMIT = 5;

export type UnsysCanvasSidebarTokens = {
  background: string;
  border: string;
  text: string;
  muted: string;
  panel: string;
  accent: string;
  overlay: string;
};

/** Visual colors the learner sees on the dark Excalidraw board. */
export type UnsysCanvasBoardStyle = {
  background: string;
  stroke: string;
  zenMode: boolean;
  /** Excalidraw grid when a board opens. Default is on. */
  gridMode: boolean;
};

export type UnsysCanvasStyle = {
  prompt: string;
  generatedAt: string | null;
  backgroundImage: string | null;
  tokens: UnsysCanvasSidebarTokens;
  canvas: UnsysCanvasBoardStyle;
};

export const DEFAULT_UNSYS_CANVAS_STYLE_TOKENS: UnsysCanvasSidebarTokens = {
  background: "#000000",
  border: "rgba(255,255,255,0.3)",
  text: "#ffffff",
  muted: "rgba(255,255,255,0.4)",
  panel: "#000000",
  accent: "#ffffff",
  overlay: "rgba(0,0,0,0.55)",
};

/**
 * Visual board: near-black fill, near-white ink (stored Excalidraw stroke
 * `#1e1e1e` inverts to `#e1e1e1`), zen on, grid on.
 */
export const DEFAULT_UNSYS_CANVAS_BOARD_STYLE: UnsysCanvasBoardStyle = {
  background: "#0a0a0a",
  stroke: "#e1e1e1",
  zenMode: true,
  gridMode: true,
};

export const EMPTY_UNSYS_CANVAS_STYLE: UnsysCanvasStyle = {
  prompt: "",
  generatedAt: null,
  backgroundImage: null,
  tokens: { ...DEFAULT_UNSYS_CANVAS_STYLE_TOKENS },
  canvas: { ...DEFAULT_UNSYS_CANVAS_BOARD_STYLE },
};

const COLOR_RE =
  /^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/;

export function isUnsysCanvasColor(value: unknown): value is string {
  const text = String(value || "").trim();
  return COLOR_RE.test(text);
}

export function unsysCanvasBoardHex6(value: unknown, fallback = DEFAULT_UNSYS_CANVAS_BOARD_STYLE.background): string {
  const text = String(value || "").trim();
  const hex = text.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3) {
      digits = digits
        .split("")
        .map((ch) => `${ch}${ch}`)
        .join("");
    }
    return `#${digits.slice(0, 6).toLowerCase()}`;
  }
  const rgb = text.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (rgb) {
    const toHex = (n: string) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, "0");
    return `#${toHex(rgb[1])}${toHex(rgb[2])}${toHex(rgb[3])}`;
  }
  if (fallback !== text && fallback) return unsysCanvasBoardHex6(fallback, "");
  return DEFAULT_UNSYS_CANVAS_BOARD_STYLE.background;
}

/** Invert RGB so a visual color can be stored for Excalidraw's dark-theme filter. */
/** Ignore color-input events that are not from the focused well. */
export function unsysCanvasBoardColorInputPatch(
  current: unknown,
  nextRaw: unknown,
  focused: boolean,
): string | null {
  if (!focused) return null;
  const next = unsysCanvasBoardHex6(nextRaw);
  if (next === unsysCanvasBoardHex6(current)) return null;
  return next;
}

export function invertSessionCanvasColor(value: unknown): string {
  const hex = unsysCanvasBoardHex6(value);
  const n = Number.parseInt(hex.slice(1), 16);
  const r = 255 - ((n >> 16) & 255);
  const g = 255 - ((n >> 8) & 255);
  const b = 255 - (n & 255);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export function parseUnsysCanvasBoardStyle(value: unknown): UnsysCanvasBoardStyle {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const backgroundSrc = row.canvasBackground ?? row.background;
  const strokeSrc = row.canvasStroke ?? row.stroke;
  const background = isUnsysCanvasColor(backgroundSrc)
    ? String(backgroundSrc).trim()
    : DEFAULT_UNSYS_CANVAS_BOARD_STYLE.background;
  const stroke = isUnsysCanvasColor(strokeSrc)
    ? String(strokeSrc).trim()
    : DEFAULT_UNSYS_CANVAS_BOARD_STYLE.stroke;
  const zenRaw = row.zenMode ?? row.zenModeEnabled ?? row.zen_mode ?? row.zen;
  const zenMode = typeof zenRaw === "boolean" ? zenRaw : DEFAULT_UNSYS_CANVAS_BOARD_STYLE.zenMode;
  const gridRaw = row.gridMode ?? row.gridModeEnabled ?? row.grid_mode ?? row.grid;
  const gridMode = typeof gridRaw === "boolean" ? gridRaw : DEFAULT_UNSYS_CANVAS_BOARD_STYLE.gridMode;
  return { background, stroke, zenMode, gridMode };
}

/** Stored Excalidraw appState for the org board look (pre-invert). */
export function unsysCanvasBoardExcalidrawChrome(canvas: unknown): {
  viewBackgroundColor: string;
  currentItemStrokeColor: string;
  zenModeEnabled: boolean;
  gridModeEnabled: boolean;
} {
  const resolved = parseUnsysCanvasBoardStyle(canvas);
  return {
    viewBackgroundColor: invertSessionCanvasColor(resolved.background),
    currentItemStrokeColor: invertSessionCanvasColor(resolved.stroke),
    zenModeEnabled: resolved.zenMode,
    gridModeEnabled: resolved.gridMode,
  };
}

export function parseUnsysCanvasStyle(value: unknown): UnsysCanvasStyle {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const tokensIn =
    row.tokens && typeof row.tokens === "object"
      ? (row.tokens as Record<string, unknown>)
      : row;
  const tokens: UnsysCanvasSidebarTokens = { ...DEFAULT_UNSYS_CANVAS_STYLE_TOKENS };
  for (const key of Object.keys(tokens) as (keyof UnsysCanvasSidebarTokens)[]) {
    const next = tokensIn[key];
    if (isUnsysCanvasColor(next)) tokens[key] = String(next).trim();
  }
  const prompt = String(row.prompt || "").trim().slice(0, UNSYS_CANVAS_STYLE_PROMPT_MAX);
  const generatedAt = String(row.generatedAt || row.generated_at || "").trim() || null;
  const backgroundImage = String(row.backgroundImage || row.background_image || "").trim() || null;
  const nested =
    row.canvas && typeof row.canvas === "object" && !Array.isArray(row.canvas)
      ? (row.canvas as Record<string, unknown>)
      : {};
  const canvas = parseUnsysCanvasBoardStyle({
    background: nested.background ?? nested.canvasBackground ?? row.canvasBackground,
    stroke: nested.stroke ?? nested.canvasStroke ?? row.canvasStroke,
    zenMode: nested.zenMode ?? nested.zenModeEnabled ?? row.zenMode ?? row.zenModeEnabled,
    gridMode: nested.gridMode ?? nested.gridModeEnabled ?? row.gridMode ?? row.gridModeEnabled,
  });
  return { prompt, generatedAt, backgroundImage, tokens, canvas };
}

export function unsysCanvasSidebarStyleCssVars(
  style: UnsysCanvasStyle | null | undefined,
): Record<string, string> {
  const resolved = parseUnsysCanvasStyle(style);
  const vars: Record<string, string> = {
    "--unsys-canvas-sidebar-bg": resolved.tokens.background,
    "--unsys-canvas-sidebar-border": resolved.tokens.border,
    "--unsys-canvas-sidebar-text": resolved.tokens.text,
    "--unsys-canvas-sidebar-muted": resolved.tokens.muted,
    "--unsys-canvas-sidebar-panel": resolved.tokens.panel,
    "--unsys-canvas-sidebar-accent": resolved.tokens.accent,
    "--unsys-canvas-sidebar-overlay": resolved.tokens.overlay,
  };
  if (resolved.backgroundImage) {
    vars["--unsys-canvas-sidebar-wash"] = `url(${resolved.backgroundImage})`;
  }
  return vars;
}

export function clampSidebarStylePrompt(value: unknown): string {
  return String(value || "").trim().slice(0, UNSYS_CANVAS_STYLE_PROMPT_MAX);
}

/** Topic-card still in the org styler: generated image, else the latest uploaded asset. */
export function unsysCanvasSidebarPreviewStill(
  style: UnsysCanvasStyle | null | undefined,
  assetUrls: readonly string[] | null | undefined,
): string | null {
  const resolved = parseUnsysCanvasStyle(style);
  if (resolved.backgroundImage) return resolved.backgroundImage;
  const urls = (assetUrls ?? [])
    .map((url) => String(url || "").trim())
    .filter(Boolean);
  return urls.length > 0 ? urls[urls.length - 1] : null;
}

export function sidebarStyleImagePrompt(input: {
  prompt: string;
  assetCount: number;
}): string {
  const look = clampSidebarStylePrompt(input.prompt) || "dark console, ink navy, sharp corners";
  const refs =
    input.assetCount > 0
      ? ` Honor the ${Math.min(input.assetCount, UNSYS_CANVAS_STYLE_ASSET_LIMIT)} uploaded reference stills for palette, texture, and mood.`
      : "";
  return `Vertical 9:16 still for a 16rem product sidebar beside a dark work canvas. Atmospheric, photographic, no type, no UI chrome, no logos, no watermarks. Mood: ${look}.${refs}`;
}

export function isMissingSidebarStyleColumn(error: {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
} | null): boolean {
  if (!error) return false;
  const msg = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`.toLowerCase();
  if (!msg.includes("sidebar_style")) return false;
  return (
    msg.includes("does not exist") ||
    msg.includes("schema cache") ||
    msg.includes("could not find") ||
    msg.includes("column")
  );
}
