"use client";

import { useEffect } from "react";
import {
  THINK_CANVAS_BOARDS,
  thinkCanvasBlankBoardHref,
  thinkCanvasBoardHref,
  thinkCanvasBoardHash,
} from "@/lib/think-canvas-boards";
import { THINK_CANVAS_HASH_PREFIX } from "@/lib/work-canvas/work-canvas-url";

export function ThinkCanvasDirectory() {
  useEffect(() => {
    const fragment = thinkCanvasBoardHash(window.location.hash || "");
    if (!fragment.startsWith(THINK_CANVAS_HASH_PREFIX)) return;
    window.location.replace(`${thinkCanvasBlankBoardHref()}#${fragment}`);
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
            Open a saved board to continue from that snapshot. The canvas lives in the
            URL hash, so you can bookmark a tab or copy the address bar after a session.
            API keys stay in the browser and never go into these links.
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
          {THINK_CANVAS_BOARDS.map((board) => (
            <li key={board.id}>
              <a
                href={thinkCanvasBoardHref(board.hash)}
                data-think-canvas-board-link={board.id}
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
                  Open board
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="font-mono text-[11px] leading-relaxed text-white/45">
          Add a board by pasting a <code className="text-white/70">#tc1…</code> hash into{" "}
          <code className="text-white/70">lib/think-canvas-boards.ts</code>, or ask the agent
          at the end of a session.
        </p>
      </div>
    </main>
  );
}
