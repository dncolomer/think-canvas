import { withPublicBase } from "@/lib/public-path";

export const CANVAS_CHAT_PATH = withPublicBase("/api/canvas-chat");

export const THINK_CANVAS_API_KEY_STORAGE = "think-canvas.apiKey";
export const THINK_CANVAS_BASE_URL_STORAGE = "think-canvas.baseUrl";
export const THINK_CANVAS_RAIL_COLLAPSED_STORAGE = "think-canvas.railCollapsed";

export type ThinkCanvasLocalSettings = {
  apiKey: string;
  baseUrl: string;
};

export function readThinkCanvasLocalSettings(): ThinkCanvasLocalSettings {
  if (typeof window === "undefined") return { apiKey: "", baseUrl: "" };
  try {
    return {
      apiKey: String(window.localStorage.getItem(THINK_CANVAS_API_KEY_STORAGE) || "").trim(),
      baseUrl: String(window.localStorage.getItem(THINK_CANVAS_BASE_URL_STORAGE) || "").trim(),
    };
  } catch {
    return { apiKey: "", baseUrl: "" };
  }
}

export function writeThinkCanvasLocalSettings(next: ThinkCanvasLocalSettings): void {
  if (typeof window === "undefined") return;
  try {
    if (next.apiKey) window.localStorage.setItem(THINK_CANVAS_API_KEY_STORAGE, next.apiKey);
    else window.localStorage.removeItem(THINK_CANVAS_API_KEY_STORAGE);
    if (next.baseUrl) window.localStorage.setItem(THINK_CANVAS_BASE_URL_STORAGE, next.baseUrl);
    else window.localStorage.removeItem(THINK_CANVAS_BASE_URL_STORAGE);
  } catch {
    /* storage blocked */
  }
}

export function readThinkCanvasRailCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(THINK_CANVAS_RAIL_COLLAPSED_STORAGE) === "1";
  } catch {
    return false;
  }
}

export function writeThinkCanvasRailCollapsed(collapsed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THINK_CANVAS_RAIL_COLLAPSED_STORAGE, collapsed ? "1" : "0");
  } catch {
    /* storage blocked */
  }
}

export function thinkCanvasChatHeaders(settings: ThinkCanvasLocalSettings): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (settings.apiKey) headers["x-ai-api-key"] = settings.apiKey;
  if (settings.baseUrl) headers["x-ai-base-url"] = settings.baseUrl;
  return headers;
}
