"use client";

import { useState } from "react";
import {
  CommandMark,
  ILE_CANVAS_COMMAND_STRIPE_CLASS,
  ILE_CANVAS_COMMAND_STRIPE_MARK_CLASS,
} from "@/components/excalidraw-canvas/command-plate";
import {
  defaultThinkCanvasBoardTitle,
  firstThinkCanvasBoardText,
  saveThinkCanvasBoard,
  type SaveThinkCanvasBoardReason,
} from "@/lib/think-canvas-saved-boards";
import { ileWorkCanvasHasLiveElements, type IleWorkCanvasScene } from "@/lib/work-canvas/work-canvas";

const RAIL_LINK_CLASS =
  "flex w-full shrink-0 items-center gap-2 border-b border-white/20 px-3 py-2 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white disabled:cursor-not-allowed disabled:text-white/30";

function statusCopy(reason: SaveThinkCanvasBoardReason | "empty-board"): string {
  if (reason === "empty-board" || reason === "empty-hash") {
    return "Draw something before saving.";
  }
  if (reason === "invalid-hash" || reason === "quota") {
    return "This board could not be stored on this device.";
  }
  return "Saving is unavailable in this browser.";
}

export function ThinkCanvasSaveBoard({
  scene,
  railCollapsed,
  flushHash,
}: {
  scene: IleWorkCanvasScene;
  railCollapsed: boolean;
  flushHash: () => Promise<string>;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedTitle, setSavedTitle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canSave = ileWorkCanvasHasLiveElements(scene);

  const openForm = () => {
    if (!canSave) {
      setError(statusCopy("empty-board"));
      setOpen(true);
      return;
    }
    setTitle(defaultThinkCanvasBoardTitle({ text: firstThinkCanvasBoardText(scene) }));
    setSavedTitle(null);
    setError(null);
    setOpen(true);
  };

  const closeForm = () => {
    if (busy) return;
    setOpen(false);
  };

  const submit = async () => {
    if (busy) return;
    if (!canSave) {
      setError(statusCopy("empty-board"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const hash = await flushHash();
      const result = saveThinkCanvasBoard({ title, hash });
      if (!result.ok) {
        setError(statusCopy(result.reason));
        return;
      }
      setSavedTitle(result.board.title);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        data-think-canvas-save-board
        aria-expanded={open}
        aria-label="Save board"
        title={canSave ? "Save board" : "Draw something before saving"}
        onClick={() => (open ? closeForm() : openForm())}
        className={railCollapsed ? ILE_CANVAS_COMMAND_STRIPE_CLASS : RAIL_LINK_CLASS}
      >
        <CommandMark
          id="save"
          className={railCollapsed ? ILE_CANVAS_COMMAND_STRIPE_MARK_CLASS : "h-3.5 w-3.5 shrink-0"}
        />
        {railCollapsed ? null : <span>Save board</span>}
      </button>
      {open ? (
        <form
          data-think-canvas-save-dialog
          className={
            railCollapsed
              ? "fixed bottom-2 left-14 z-50 flex w-64 flex-col gap-2 border border-white/30 bg-black p-3"
              : "fixed bottom-2 left-64 z-50 flex w-64 flex-col gap-2 border border-white/30 bg-black p-3"
          }
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <label className="font-mono text-[10px] uppercase tracking-wider text-white/60">
            Board name
            <input
              data-think-canvas-save-title
              type="text"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={!canSave || busy}
              className="mt-1 w-full border border-white/30 bg-neutral-950 px-2 py-1.5 font-mono text-[12px] text-white"
            />
          </label>
          <p className="font-mono text-[10px] leading-snug text-white/50">
            Keeps a snapshot on this device. The live board stays in the URL, so sharing is
            still the address bar.
          </p>
          {error ? (
            <p data-think-canvas-save-error className="font-mono text-[11px] text-red-300">
              {error}
            </p>
          ) : null}
          {savedTitle ? (
            <p data-think-canvas-save-done className="font-mono text-[11px] text-white">
              Saved "{savedTitle}". It is in Boards.
            </p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              data-think-canvas-save-confirm
              disabled={!canSave || busy}
              className="border border-white bg-white px-2 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-black hover:bg-neutral-200 disabled:border-neutral-700 disabled:bg-neutral-900 disabled:text-neutral-500"
            >
              {busy ? "Saving" : "Save"}
            </button>
            <button
              type="button"
              data-think-canvas-save-cancel
              onClick={closeForm}
              className="border border-white/40 px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider text-white/80 hover:border-white hover:text-white"
            >
              Close
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
