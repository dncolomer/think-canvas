/**
 * Shipped Unsys Canvas boards for the directory (GitHub Pages catalog).
 *
 * Use Save board on the canvas to keep a snapshot on this device. That does
 * not replace this catalog. To ship a board with the app, paste a `#tc1…`
 * hash into a new entry here. Newest catalog boards go at the top.
 * Keep API keys out of hashes and out of this file.
 */
import { publicBasePath } from "@/lib/public-path";
import { UNSYS_CANVAS_BOARD_HASH_2026_11_30 } from "@/lib/unsys-canvas-board-hash-2026-11-30";

export type UnsysCanvasBoardOrigin = "catalog" | "local";

export type UnsysCanvasBoard = {
  id: string;
  title: string;
  added: string;
  note?: string;
  /** Hash fragment without `#`, starting with `tc1.` */
  hash: string;
  origin?: UnsysCanvasBoardOrigin;
};

export function unsysCanvasBoardHash(raw: string): string {
  const value = String(raw || "").trim();
  const fromUrl = value.indexOf("#");
  const fragment = fromUrl >= 0 ? value.slice(fromUrl + 1) : value.replace(/^#/, "");
  return fragment.trim();
}

export function unsysCanvasBoardHref(hash: string): string {
  const fragment = unsysCanvasBoardHash(hash);
  const base = publicBasePath();
  return `${base}/board/#${fragment}`;
}

export function unsysCanvasBlankBoardHref(): string {
  return `${publicBasePath()}/board/`;
}

export function unsysCanvasDirectoryHref(): string {
  const base = publicBasePath();
  return base ? `${base}/` : "/";
}

export const UNSYS_CANVAS_BOARDS: readonly UnsysCanvasBoard[] = [
  {
    id: "2026-11-30",
    title: "Session 2026-11-30",
    added: "2026-11-30",
    note: "First saved board.",
    hash: UNSYS_CANVAS_BOARD_HASH_2026_11_30,
  },
];
