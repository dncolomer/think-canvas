/**
 * Device-local saved boards. Live editing still lives in the URL hash;
 * this store is only the durable copies the directory list can show.
 */
import {
  thinkCanvasBoardHash,
  type ThinkCanvasBoard,
} from "@/lib/think-canvas-boards";
import { THINK_CANVAS_HASH_PREFIX } from "@/lib/work-canvas/work-canvas-url";

export const THINK_CANVAS_SAVED_BOARDS_STORAGE = "think-canvas.savedBoards";

export type ThinkCanvasBoardStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type SaveThinkCanvasBoardReason =
  | "empty-hash"
  | "invalid-hash"
  | "quota"
  | "unavailable";

export type SaveThinkCanvasBoardResult =
  | { ok: true; board: ThinkCanvasBoard; boards: ThinkCanvasBoard[] }
  | { ok: false; reason: SaveThinkCanvasBoardReason };

type ThinkCanvasBoardTextSource = {
  elements?: Array<{
    type?: string;
    isDeleted?: boolean;
    text?: unknown;
    originalText?: unknown;
  }>;
};

export function thinkCanvasBoardAddedStamp(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function firstThinkCanvasBoardText(
  scene: ThinkCanvasBoardTextSource | null | undefined,
): string {
  const elements = scene?.elements;
  if (!Array.isArray(elements)) return "";
  for (const el of elements) {
    if (!el || el.type !== "text" || el.isDeleted) continue;
    const text = String(el.text || el.originalText || "")
      .trim()
      .replace(/\s+/g, " ");
    if (text) return text;
  }
  return "";
}

export function defaultThinkCanvasBoardTitle(input?: {
  text?: string;
  now?: Date;
}): string {
  const text = String(input?.text || "").trim();
  if (text) return text.slice(0, 60);
  return `Board ${thinkCanvasBoardAddedStamp(input?.now).slice(0, 10)}`;
}

export function parseSavedThinkCanvasBoards(raw: string | null | undefined): ThinkCanvasBoard[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const boards: ThinkCanvasBoard[] = [];
    const seen = new Set<string>();
    for (const item of parsed) {
      const board = coerceSavedBoard(item);
      if (!board) continue;
      if (seen.has(board.hash)) continue;
      seen.add(board.hash);
      boards.push(board);
    }
    return boards;
  } catch {
    return [];
  }
}

export function mergeThinkCanvasBoards(
  catalog: readonly ThinkCanvasBoard[],
  saved: readonly ThinkCanvasBoard[],
): ThinkCanvasBoard[] {
  const out: ThinkCanvasBoard[] = [];
  const seen = new Set<string>();
  const push = (board: ThinkCanvasBoard, origin: ThinkCanvasBoard["origin"]) => {
    const hash = thinkCanvasBoardHash(board.hash);
    if (!hash || seen.has(hash)) return;
    seen.add(hash);
    out.push({ ...board, hash, origin: board.origin ?? origin });
  };
  for (const board of saved) push(board, "local");
  for (const board of catalog) push(board, "catalog");
  return out;
}

export function upsertSavedThinkCanvasBoard(
  existing: readonly ThinkCanvasBoard[],
  input: { title: string; hash: string; note?: string; now?: Date; id?: string },
): SaveThinkCanvasBoardResult {
  const hash = thinkCanvasBoardHash(input.hash);
  if (!hash) return { ok: false, reason: "empty-hash" };
  if (!hash.startsWith(THINK_CANVAS_HASH_PREFIX) || hash.length <= THINK_CANVAS_HASH_PREFIX.length) {
    return { ok: false, reason: "invalid-hash" };
  }
  const title = String(input.title || "").trim() || defaultThinkCanvasBoardTitle({ now: input.now });
  const previous = existing.find((board) => thinkCanvasBoardHash(board.hash) === hash);
  const board: ThinkCanvasBoard = {
    id: input.id || previous?.id || newSavedBoardId(input.now),
    title,
    added: thinkCanvasBoardAddedStamp(input.now),
    note: input.note?.trim() || previous?.note || "Saved on this device.",
    hash,
    origin: "local",
  };
  const boards = [board, ...existing.filter((item) => thinkCanvasBoardHash(item.hash) !== hash)];
  return { ok: true, board, boards };
}

export function readSavedThinkCanvasBoards(
  storage: ThinkCanvasBoardStorage | null = windowBoardStorage(),
): ThinkCanvasBoard[] {
  if (!storage) return [];
  try {
    return parseSavedThinkCanvasBoards(storage.getItem(THINK_CANVAS_SAVED_BOARDS_STORAGE));
  } catch {
    return [];
  }
}

export function saveThinkCanvasBoard(
  input: { title: string; hash: string; note?: string; now?: Date },
  storage: ThinkCanvasBoardStorage | null = windowBoardStorage(),
): SaveThinkCanvasBoardResult {
  if (!storage) return { ok: false, reason: "unavailable" };
  const upserted = upsertSavedThinkCanvasBoard(readSavedThinkCanvasBoards(storage), input);
  if (!upserted.ok) return upserted;
  try {
    storage.setItem(THINK_CANVAS_SAVED_BOARDS_STORAGE, JSON.stringify(upserted.boards));
    return upserted;
  } catch {
    return { ok: false, reason: "quota" };
  }
}

export function listThinkCanvasDirectoryBoards(
  catalog: readonly ThinkCanvasBoard[],
  storage: ThinkCanvasBoardStorage | null = windowBoardStorage(),
): ThinkCanvasBoard[] {
  return mergeThinkCanvasBoards(catalog, readSavedThinkCanvasBoards(storage));
}

function coerceSavedBoard(item: unknown): ThinkCanvasBoard | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const rec = item as Record<string, unknown>;
  const hash = thinkCanvasBoardHash(String(rec.hash || ""));
  if (!hash.startsWith(THINK_CANVAS_HASH_PREFIX)) return null;
  const title = String(rec.title || "").trim();
  if (!title) return null;
  const id = String(rec.id || "").trim() || `local-${hash.slice(0, 24)}`;
  const added = String(rec.added || "").trim() || thinkCanvasBoardAddedStamp();
  const note = typeof rec.note === "string" && rec.note.trim() ? rec.note.trim() : undefined;
  return { id, title, added, note, hash, origin: "local" };
}

function newSavedBoardId(now = new Date()): string {
  return `local-${now.getTime().toString(36)}`;
}

function windowBoardStorage(): ThinkCanvasBoardStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
