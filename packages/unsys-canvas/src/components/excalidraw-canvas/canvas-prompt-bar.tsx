"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { UNSYS_CANVAS_PROMPT_BAR_FALLBACK_WIDTH, unsysCanvasSlashBarOpen } from "@/lib/work-canvas/work-canvas";
import {
  UNSYS_CANVAS_COMMAND_DOCK_STORAGE_KEY,
  clampUnsysCanvasCommandDockPoint,
  unsysCanvasCommandDockAfterDrag,
  unsysCanvasCommandDockFloatWidth,
  unsysCanvasCommandDockVisible,
  unsysCanvasCommandDockFrame,
  parseUnsysCanvasCommandDock,
  serializeUnsysCanvasCommandDock,
  type UnsysCanvasCommandDockMode,
  type UnsysCanvasCommandDockState,
} from "@/lib/work-canvas-command-dock";
import {
  filterUnsysCanvasCommands,
  unsysCanvasCommandDraft,
  unsysCanvasCommandNeedsSelection,
  unsysCanvasCommandsFor,
  type UnsysCanvasCommandId,
} from "@/lib/work-canvas/work-canvas-commands";
import type { UnsysCanvasElement } from "@/lib/work-canvas/work-canvas";
import { UnsysCanvasDictateButton } from "@/components/session-view/work-canvas-dictate-button";
import { UnsysCanvasPointerButton } from "@/components/session-view/work-canvas-pointer-button";
import { useExtraCommands } from "@/components/extra-commands-context";
import { usePublishCanvasCommandApi } from "@/components/session-view/session-command-bridge";
import { usePublishMarkDraft } from "@/components/session-view/session-policy-context";
import type { MarkMode } from "@/lib/session-marks";
import {
  CommandMark,
  CommandPlate,
  UNSYS_CANVAS_COMMAND_BUTTON_CLASS,
  UNSYS_CANVAS_COMMAND_RAIL_CLASS,
  unsysCanvasCommandIndex,
} from "@/components/excalidraw-canvas/command-plate";

function unsysCanvasShowsCraftInsight(_mode?: unknown): boolean {
  return false;
}

function unsysCanvasCraftInsightUsable(): boolean {
  return false;
}

const DOCK_ANCHORS: readonly { mode: UnsysCanvasCommandDockMode; title: string }[] = [
  { mode: "bottom-left", title: "Anchor at the bottom left" },
  { mode: "left", title: "Anchor as a full-height bar on the left" },
  { mode: "right", title: "Anchor beside the sidebar" },
];

function DockAnchorIcon({ mode }: { mode: UnsysCanvasCommandDockMode }) {
  const bar =
    mode === "bottom-left" ? "M3 10h6v3H3z" : mode === "left" ? "M3 3h3v10H3z" : "M10 3h3v10h-3z";
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={1.2}
      aria-hidden
    >
      <path fill="none" d="M3 3h10v10H3z" />
      <path d={bar} />
    </svg>
  );
}

export function CanvasPromptBar({
  askInFlight,
  canvasSelectionActive,
  promptBarWidth,
  hostWidth = 0,
  hostHeight = 0,
  submitCommand,
  slashBarOpen,
  commandText,
  setCommandText,
  handleQuickAction,
  commandInputRef,
  dictateTranscript,
  dictateListening = false,
  getLiveTranscript,
  viewModeEnabled,
  writeDictatedText,
  onDictateActive,
  pointerActive = false,
  onTogglePointer,
  markMode,
  markQuestions,
  markListKey,
  selectedMarkTexts,
  markSpeech,
}: {
  askInFlight: number;
  canvasSelectionActive: boolean;
  promptBarWidth: number;
  hostWidth?: number;
  hostHeight?: number;
  submitCommand: () => void;
  slashBarOpen: boolean;
  commandText: string;
  setCommandText: (value: string) => void;
  handleQuickAction: (id: UnsysCanvasCommandId, selected?: UnsysCanvasElement[]) => void;
  commandInputRef: RefObject<HTMLInputElement | null>;
  dictateTranscript?: string;
  dictateListening?: boolean;
  getLiveTranscript?: () => string;
  viewModeEnabled?: boolean;
  writeDictatedText: (text: string, commit: boolean) => UnsysCanvasElement[];
  onDictateActive?: (active: boolean) => void;
  selectedCanvasElements: () => UnsysCanvasElement[];
  pointerActive?: boolean;
  onTogglePointer?: () => void;
  markMode?: MarkMode | null;
  markQuestions?: readonly { id?: string | null; text?: string | null }[];
  markListKey?: string | null;
  selectedMarkTexts: string[];
  markSpeech: string;
}) {
  const [dockState, setDockState] = useState<UnsysCanvasCommandDockState>({ mode: "bottom-left", left: 0, top: 0 });
  const formRef = useRef<HTMLFormElement>(null);
  const suppressClickRef = useRef(false);
  const stopDragRef = useRef<(() => void) | null>(null);
  const publishDraft = usePublishMarkDraft();
  const publishCommands = usePublishCanvasCommandApi();
  const runCommandRef = useRef(handleQuickAction);
  const clearCommandRef = useRef(setCommandText);
  const writeDictatedRef = useRef(writeDictatedText);
  const dictateActiveRef = useRef(onDictateActive);
  runCommandRef.current = handleQuickAction;
  clearCommandRef.current = setCommandText;
  writeDictatedRef.current = writeDictatedText;
  dictateActiveRef.current = onDictateActive;
  const questionKey = (markQuestions ?? [])
    .map((question) => `${question.id || ""}:${question.text || ""}`)
    .join("|");
  const selectionKey = selectedMarkTexts.join("\n");
  useEffect(() => {
    if (!markMode) {
      publishDraft(null);
      return;
    }
    publishDraft({
      mode: markMode,
      questions: markQuestions ?? [],
      listKey: markListKey ?? null,
      selectionActive: canvasSelectionActive,
      selectedTexts: selectedMarkTexts,
      speech: markSpeech,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- sync prompt bar on selection id change
  }, [
    canvasSelectionActive,
    markSpeech,
    publishDraft,
    questionKey,
    selectionKey,
    markListKey,
    markMode,
  ]);
  useEffect(() => {
    try {
      setDockState(parseUnsysCanvasCommandDock(sessionStorage.getItem(UNSYS_CANVAS_COMMAND_DOCK_STORAGE_KEY)));
    } catch {
      // Storage can be blocked. The box stays at the bottom left.
    }
    return () => stopDragRef.current?.();
  }, []);
  const extras = useExtraCommands();
  const commandDraft = unsysCanvasCommandDraft(commandText);
  const commands = filterUnsysCanvasCommands(
    commandDraft.slash ? commandDraft.query : "",
    markMode,
    extras,
  );
  const catalog = unsysCanvasCommandsFor(markMode, extras);
  void unsysCanvasShowsCraftInsight(markMode);
  void unsysCanvasCraftInsightUsable();
  const dictateOn = dictateTranscript !== undefined && !viewModeEnabled;
  const togglePointerRef = useRef(onTogglePointer);
  togglePointerRef.current = onTogglePointer;
  useEffect(() => {
    publishCommands({
      selectionActive: canvasSelectionActive,
      run(id) {
        clearCommandRef.current("");
        runCommandRef.current(id);
      },
      dictate: dictateOn
        ? {
            transcript: dictateTranscript ?? "",
            getLiveTranscript,
            write: (text, commit) => {
              writeDictatedRef.current(text, commit);
            },
            run: (text) => {
              const selected = writeDictatedRef.current(text, true);
              if (!selected.length) return;
              runCommandRef.current("draw", selected);
            },
            onActive: (active) => dictateActiveRef.current?.(active),
          }
        : null,
      pointer: togglePointerRef.current
        ? {
            active: pointerActive,
            toggle: () => togglePointerRef.current?.(),
          }
        : null,
      craft: null,
      autoLayout: null,
    });
  }, [
    canvasSelectionActive,
    dictateOn,
    dictateTranscript,
    getLiveTranscript,
    pointerActive,
    publishCommands,
  ]);
  useEffect(() => () => publishCommands(null), [publishCommands]);
  const floatWidth = unsysCanvasCommandDockFloatWidth(
    Math.max(promptBarWidth, UNSYS_CANVAS_PROMPT_BAR_FALLBACK_WIDTH),
    hostWidth,
  );
  const frame = unsysCanvasCommandDockFrame({
    state: dockState,
    hostWidth,
    hostHeight,
    floatWidth,
  });
  const rail = frame.mode === "left" || frame.mode === "right";
  const commandDockVisible = unsysCanvasCommandDockVisible(markMode);
  const rememberDock = (next: UnsysCanvasCommandDockState) => {
    setDockState(next);
    try {
      sessionStorage.setItem(UNSYS_CANVAS_COMMAND_DOCK_STORAGE_KEY, serializeUnsysCanvasCommandDock(next));
    } catch {
      // The dock still moves for this view.
    }
  };
  const beginDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target;
    if (target instanceof Element && target.closest("input, textarea")) return;
    const form = formRef.current;
    const host = form?.offsetParent instanceof HTMLElement ? form.offsetParent : null;
    if (!form || !host) return;
    const formRect = form.getBoundingClientRect();
    const hostRect = host.getBoundingClientRect();
    const originLeft = formRect.left - hostRect.left;
    const originTop = formRect.top - hostRect.top;
    const startX = event.clientX;
    const startY = event.clientY;
    let moved = false;
    const box = {
      hostWidth: hostRect.width,
      hostHeight: hostRect.height,
      boxWidth: formRect.width,
      boxHeight: formRect.height,
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (stopDragRef.current === stop) stopDragRef.current = null;
    };
    const finish = (clientX: number, clientY: number) => {
      stop();
      if (!moved) return;
      suppressClickRef.current = true;
      rememberDock(
        unsysCanvasCommandDockAfterDrag({
          left: originLeft + (clientX - startX),
          top: originTop + (clientY - startY),
          ...box,
        }),
      );
    };
    const onMove = (move: PointerEvent) => {
      const dx = move.clientX - startX;
      const dy = move.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      const clamped = clampUnsysCanvasCommandDockPoint({
        left: originLeft + dx,
        top: originTop + dy,
        ...box,
      });
      setDockState({ mode: "free", left: clamped.left, top: clamped.top });
    };
    const onUp = (up: PointerEvent) => finish(up.clientX, up.clientY);
    stopDragRef.current?.();
    stopDragRef.current = stop;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  return commandDockVisible ? (
          <form
            ref={formRef}
            data-unsys-canvas-canvas-prompt-bar
            data-unsys-canvas-canvas-prompt-mode="commands"
            data-unsys-canvas-command-dock={frame.mode}
            data-unsys-canvas-excalidraw-ask="true"
            data-unsys-canvas-excalidraw-ask-busy={askInFlight > 0 ? "true" : undefined}
            data-unsys-canvas-canvas-prompt-bar-busy={askInFlight > 0 ? "true" : undefined}
            className="pointer-events-none absolute z-[58] flex flex-col"
            style={{
              left: frame.left ?? undefined,
              right: frame.right ?? undefined,
              top: frame.top ?? undefined,
              bottom: frame.bottom ?? undefined,
              width: frame.width,
            }}
            onSubmit={(event) => {
              event.preventDefault();
              submitCommand();
            }}
          >
            <div
              className={`pointer-events-auto relative flex w-full flex-col gap-1.5 ${rail ? "h-full" : ""}`}
              onPointerDown={beginDrag}
              onClickCapture={(event) => {
                if (!suppressClickRef.current) return;
                suppressClickRef.current = false;
                event.preventDefault();
                event.stopPropagation();
              }}
            >
              <div className={`relative flex w-full flex-col gap-1 rounded-none border border-white bg-neutral-950/95 shadow-[0_12px_40px_rgba(0,0,0,0.55)] ${rail ? "min-h-0 flex-1 overflow-y-auto p-1" : "gap-1.5 p-2"}`}>
              <div
                data-unsys-canvas-command-dock-grip
                className="sticky top-0 z-10 flex cursor-grab items-center gap-1 border border-white/40 bg-black px-1 py-1 active:cursor-grabbing"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/55">drag</span>
                <span className="ml-auto flex items-center gap-1">
                  {DOCK_ANCHORS.map((anchor) => {
                    const selected = frame.mode === anchor.mode;
                    return (
                      <button
                        key={anchor.mode}
                        type="button"
                        data-unsys-canvas-command-dock-anchor={anchor.mode}
                        aria-pressed={selected}
                        aria-label={anchor.title}
                        title={anchor.title}
                        onClick={() => rememberDock({ mode: anchor.mode, left: dockState.left, top: dockState.top })}
                        className={`flex aspect-square h-6 w-6 items-center justify-center rounded-none border p-0 ${selected ? "border-white bg-white text-neutral-950" : "border-white/40 text-white/55 hover:border-white hover:text-white"}`}
                      >
                        <DockAnchorIcon mode={anchor.mode} />
                      </button>
                    );
                  })}
                </span>
              </div>
                <div
                  data-unsys-canvas-learn-more
                  data-unsys-canvas-learn-more-actions
                  className={rail ? "grid w-full grid-cols-1 gap-1" : "grid w-full grid-cols-4 gap-1"}
                >
                  {commands.map((command) => {
                    const needsSelection = unsysCanvasCommandNeedsSelection(command.id);
                    const blocked =
                      needsSelection &&
                      !canvasSelectionActive &&
                      !(command.id === "draw" && dictateListening);
                    return (
                      <button
                        key={command.id}
                        type="button"
                        data-unsys-canvas-learn-more-quick={command.id}
                        aria-label={command.label}
                        title={command.tooltip}
                        disabled={blocked}
                        onClick={() => {
                          if (blocked) return;
                          setCommandText("");
                          handleQuickAction(command.id);
                        }}
                        className={rail ? UNSYS_CANVAS_COMMAND_RAIL_CLASS : UNSYS_CANVAS_COMMAND_BUTTON_CLASS}
                      >
                        <CommandPlate index={unsysCanvasCommandIndex(command.id, catalog)} />
                        <CommandMark id={command.id} label={command.label} />
                        <span>{command.label}</span>
                      </button>
                    );
                  })}
                </div>
                {unsysCanvasSlashBarOpen({
                  selectionActive: canvasSelectionActive,
                  slashIntent: slashBarOpen,
                }) ? (
                <div className={rail ? "absolute top-8 z-20 flex w-56 flex-col gap-1 border border-white bg-neutral-950 p-1 " + (frame.mode === "right" ? "right-full mr-1" : "left-full ml-1") : "flex items-stretch gap-1"}>
                  <input
                    ref={commandInputRef}
                    data-unsys-canvas-canvas-prompt-bar-input
                    data-unsys-canvas-canvas-command-input
                    type="text"
                    value={commandText}
                    onChange={(event) => setCommandText(event.target.value)}
                    placeholder="Type / for a command"
                    aria-label="Type / for a command"
                    className="min-w-0 flex-1 rounded-none border border-neutral-600 bg-neutral-900 px-2 py-1.5 text-sm text-white placeholder-neutral-500 focus:border-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-unsys-canvas-canvas-prompt-bar-send
                    className="rounded-none border border-white bg-white px-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-950 hover:bg-neutral-200"
                  >
                    Run
                  </button>
                </div>
                ) : null}
                {(dictateTranscript !== undefined && !viewModeEnabled) || onTogglePointer ? (
                <div
                  data-unsys-canvas-board-tools
                  className={
                    rail
                      ? "mt-1 grid w-full grid-cols-1 gap-1 border-t border-white/30 pt-1.5"
                      : "mt-1 flex w-full flex-col gap-1.5 border-t border-white/30 pt-1.5"
                  }
                >
                  <p className="px-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">board</p>
                  <div className={rail ? "grid w-full grid-cols-1 gap-1" : "flex w-full items-stretch gap-1"}>
                  {dictateTranscript !== undefined && !viewModeEnabled ? (
                    <UnsysCanvasDictateButton
                      square={rail}
                      listening={dictateListening}
                      transcript={dictateTranscript}
                      getLiveTranscript={getLiveTranscript}
                      onLiveText={(text) => writeDictatedText(text, false)}
                      onCommit={(text) => writeDictatedText(text, true)}
                      onRun={(text) => {
                        const selected = writeDictatedText(text, true);
                        if (!selected.length) return;
                        handleQuickAction("draw", selected);
                      }}
                      onActiveChange={onDictateActive}
                    />
                  ) : null}
                  {onTogglePointer ? (
                    <UnsysCanvasPointerButton
                      square={rail}
                      active={pointerActive}
                      onToggle={onTogglePointer}
                    />
                  ) : null}
                  </div>
                </div>
                ) : null}
              </div>
            </div>
          </form>
  ) : null;
}
