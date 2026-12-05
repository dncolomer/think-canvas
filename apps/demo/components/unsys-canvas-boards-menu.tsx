"use client";

import { useState } from "react";
import {
  CommandMark,
  UNSYS_CANVAS_COMMAND_STRIPE_CLASS,
  UNSYS_CANVAS_COMMAND_STRIPE_MARK_CLASS,
} from "unsys-canvas";
import {
  unsysCanvasBoardHref,
  unsysCanvasDirectoryHref,
  type UnsysCanvasBoard,
} from "@/lib/unsys-canvas-boards";
import {
  confirmDeleteUnsysCanvasBoard,
  deleteSavedUnsysCanvasBoard,
  hrefAfterDeletingOpenBoard,
  readSavedUnsysCanvasBoards,
} from "@/lib/unsys-canvas-saved-boards";

const RAIL_LINK_CLASS =
  "flex w-full shrink-0 items-center gap-2 border-b border-white/20 px-3 py-2 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white";

export function UnsysCanvasBoardsMenu({ railCollapsed }: { railCollapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const [boards, setBoards] = useState<UnsysCanvasBoard[]>([]);

  const openMenu = () => {
    setBoards(readSavedUnsysCanvasBoards());
    setOpen(true);
  };

  const deleteBoard = (board: UnsysCanvasBoard) => {
    if (!confirmDeleteUnsysCanvasBoard(board.title)) return;
    const result = deleteSavedUnsysCanvasBoard(board.id);
    if (!result.ok) return;
    setBoards(result.boards);
    const href = hrefAfterDeletingOpenBoard({
      deletedHash: result.deleted.hash,
      remaining: result.boards,
      currentHash: typeof window === "undefined" ? "" : window.location.hash,
    });
    if (href) window.location.assign(href);
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        data-unsys-canvas-boards-menu
        aria-expanded={open}
        aria-label="Boards"
        title="Boards"
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={railCollapsed ? UNSYS_CANVAS_COMMAND_STRIPE_CLASS : RAIL_LINK_CLASS}
      >
        <CommandMark
          id="boards"
          className={railCollapsed ? UNSYS_CANVAS_COMMAND_STRIPE_MARK_CLASS : "h-3.5 w-3.5 shrink-0"}
        />
        {railCollapsed ? null : <span>Boards</span>}
      </button>
      {open ? (
        <div
          data-unsys-canvas-boards-menu-list
          className={
            railCollapsed
              ? "fixed bottom-12 left-14 z-50 flex w-72 flex-col gap-2 border border-white/30 bg-black p-3"
              : "fixed bottom-12 left-64 z-50 flex w-72 flex-col gap-2 border border-white/30 bg-black p-3"
          }
        >
          <p className="font-mono text-[10px] uppercase tracking-wider text-white/60">Saved boards</p>
          {boards.length ? (
            <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
              {boards.map((board) => (
                <li
                  key={board.id}
                  className="flex items-stretch gap-1 border border-white/20"
                  data-unsys-canvas-saved-board={board.id}
                >
                  <a
                    href={unsysCanvasBoardHref(board.hash)}
                    className="min-w-0 flex-1 px-2 py-1.5 font-mono text-[12px] text-white hover:bg-neutral-900"
                  >
                    {board.title}
                  </a>
                  <button
                    type="button"
                    data-unsys-canvas-delete-board={board.id}
                    aria-label={`Delete ${board.title}`}
                    onClick={() => deleteBoard(board)}
                    className="shrink-0 border-l border-white/20 px-2 font-mono text-[10px] uppercase tracking-wider text-white/70 hover:bg-neutral-900 hover:text-white"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-mono text-[11px] text-white/55">No saved boards on this device.</p>
          )}
          <a
            href={unsysCanvasDirectoryHref()}
            data-unsys-canvas-boards-link
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/80 hover:text-white"
          >
            All boards
          </a>
        </div>
      ) : null}
    </div>
  );
}
