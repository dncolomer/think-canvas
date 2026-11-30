/**
 * Saved Think Canvas boards for the GitHub Pages directory.
 *
 * After a session, paste the `#tc1…` hash from the board address bar into a
 * new entry here (or ask the agent to). Newest boards go at the top.
 * Keep API keys out of hashes and out of this file.
 */
import { publicBasePath } from "@/lib/public-path";
import { THINK_CANVAS_BOARD_HASH_2026_11_30 } from "@/lib/think-canvas-board-hash-2026-11-30";

export type ThinkCanvasBoard = {
  id: string;
  title: string;
  added: string;
  note?: string;
  /** Hash fragment without `#`, starting with `tc1.` */
  hash: string;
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
