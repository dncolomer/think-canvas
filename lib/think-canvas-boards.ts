/**
 * Shipped Think Canvas boards for the directory (GitHub Pages catalog).
 *
 * Use Save board on the canvas to keep a snapshot on this device. That does
 * not replace this catalog. To ship a board with the app, paste a `#tc1…`
 * hash into a new entry here. Newest catalog boards go at the top.
 * Keep API keys out of hashes and out of this file.
 */
import { publicBasePath } from "@/lib/public-path";
import { THINK_CANVAS_BOARD_HASH_2026_11_30 } from "@/lib/think-canvas-board-hash-2026-11-30";

export type ThinkCanvasBoardOrigin = "catalog" | "local";

export type ThinkCanvasBoard = {
  id: string;
  title: string;
  added: string;
  note?: string;
  /** Hash fragment without `#`, starting with `tc1.` */
  hash: string;
  origin?: ThinkCanvasBoardOrigin;
};

export function thinkCanvasBoardHash(raw: string): string {
  const value = String(raw || "").trim();
  const fromUrl = value.indexOf("#");
  const fragment = fromUrl >= 0 ? value.slice(fromUrl + 1) : value.replace(/^#/, "");
  return fragment.trim();
}

export function thinkCanvasBoardHref(hash: string): string {
  const fragment = thinkCanvasBoardHash(hash);
  const base = publicBasePath();
  return `${base}/board/#${fragment}`;
}

export function thinkCanvasBlankBoardHref(): string {
  return `${publicBasePath()}/board/`;
}

export function thinkCanvasDirectoryHref(): string {
  const base = publicBasePath();
  return base ? `${base}/` : "/";
}

export const THINK_CANVAS_BOARDS: readonly ThinkCanvasBoard[] = [
  {
    id: "2026-11-30",
    title: "Session 2026-11-30",
    added: "2026-11-30",
    note: "First saved board.",
    hash: THINK_CANVAS_BOARD_HASH_2026_11_30,
  },
];
