"use client";

import { useEffect, useState } from "react";
import {
  THINK_CANVAS_BOARDS,
  thinkCanvasBlankBoardHref,
  thinkCanvasBoardHref,
  thinkCanvasBoardHash,
  type ThinkCanvasBoard,
} from "@/lib/think-canvas-boards";
import { listThinkCanvasDirectoryBoards } from "@/lib/think-canvas-saved-boards";
import { THINK_CANVAS_HASH_PREFIX } from "@/lib/work-canvas/work-canvas-url";

export function ThinkCanvasDirectory() {
  const [boards, setBoards] = useState<readonly ThinkCanvasBoard[]>(THINK_CANVAS_BOARDS);

  useEffect(() => {
    const fragment = thinkCanvasBoardHash(window.location.hash || "");
    if (!fragment.startsWith(THINK_CANVAS_HASH_PREFIX)) return;
    window.location.replace(`${thinkCanvasBlankBoardHref()}#${fragment}`);
  }, []);

  useEffect(() => {
    setBoards(listThinkCanvasDirectoryBoards(THINK_CANVAS_BOARDS));
  }, []);

  return (
    <main
      data-think-canvas-directory
      className="min-h-screen bg-black px-6 py-12 text-white md:px-10"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-3 border-b border-white/20 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">
            Think Canvas
          </p>
          <h1 className="font-mono text-3xl font-semibold tracking-tight">Boards</h1>
          <p className="max-w-2xl font-mono text-[13px] leading-relaxed text-white/70">
            Open a saved board to continue from that snapshot. The live canvas stays in
            the URL hash, so you can bookmark a tab or copy the address bar to share.
            Save board on the canvas keeps a copy in this list on this device. API keys
            stay in the browser and never go into these links.
          </p>
          <a
            href={thinkCanvasBlankBoardHref()}
            data-think-canvas-blank-board
            className="mt-2 inline-flex w-fit items-center border border-white bg-white px-3 py-2 font-mono text-[12px] uppercase tracking-[0.14em] text-neutral-950 hover:bg-neutral-200"
          >
            Blank board
          </a>
        </header>
        <ul className="flex flex-col gap-3">
          {boards.map((board) => (
            <li key={board.id}>
              <a
                href={thinkCanvasBoardHref(board.hash)}
                data-think-canvas-board-link={board.id}
                data-think-canvas-board-origin={board.origin ?? "catalog"}
                className="flex flex-col gap-2 border border-white/25 bg-neutral-950 px-4 py-4 hover:border-white hover:bg-neutral-900"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-mono text-[15px] font-semibold uppercase tracking-[0.12em]">
                    {board.title}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-white/50">{board.added}</span>
                </span>
                {board.note ? (
                  <span className="font-mono text-[12px] leading-relaxed text-white/65">
                    {board.note}
                  </span>
                ) : null}
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/80">
                  {board.origin === "local" ? "Open saved board" : "Open board"}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="font-mono text-[11px] leading-relaxed text-white/45">
          Save board on the canvas adds a snapshot to this list on this device. Sharing is
          still the board URL. Catalog boards ship with the app in{" "}
          <code className="text-white/70">lib/think-canvas-boards.ts</code>.
        </p>
      </div>
    </main>
  );
}
