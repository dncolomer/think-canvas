"use client";

import { useState } from "react";
import {
  AutoLayoutToggle,
  CommandMark,
  ILE_CANVAS_COMMAND_SIDEBAR_CLASS,
  ILE_CANVAS_COMMAND_SIDEBAR_MARK_CLASS,
} from "@/components/excalidraw-canvas/command-plate";
import { IleCanvasDictateButton } from "@/components/session-view/work-canvas-dictate-button";
import { IleCanvasPointerButton } from "@/components/session-view/work-canvas-pointer-button";
import { SessionCommandCheatsheet } from "@/components/session-view/session-command-cheatsheet";
import { useSessionCanvasCommands } from "@/components/session-view/session-command-bridge";
import {
  ILE_WORK_CANVAS_CHEATSHEET_LABEL,
  ileWorkCanvasCommandNeedsSelection,
  ileWorkCanvasCommandShortcutLabel,
  ileWorkCanvasCommandsFor,
} from "@/lib/work-canvas/work-canvas-commands";
import { SESSION_INSTRUCTIONS, type SessionGuideId } from "@/lib/session-instructions";

const TAB_CLASS =
  "flex min-w-0 items-center justify-center rounded-none px-1 py-1 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.08em]";

type GuideTab = "commands" | "help";

/**
 * Sidebar focus for Learn, Calibrate, and Verification.
 * Learn and Verification run canvas commands from this rail.
 * Calibrate has no canvas, so this panel is Help only.
 * Calibrate and Verification have no Harness tab.
 */
export function SessionGuidePanel({
  guide,
  remainingSeconds = 0,
  inertCommands = false,
}: {
  guide: SessionGuideId;
  remainingSeconds?: number;
  /** Protocol Settings preview: tiles look live, clicks do nothing. */
  inertCommands?: boolean;
}) {
  const canvasCommands = true;
  const [tab, setTab] = useState<GuideTab>("commands");
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false);
  const [dictating, setDictating] = useState(false);
  const bridge = useSessionCanvasCommands();
  const commandsOpen = tab === "commands";
  const text = SESSION_INSTRUCTIONS[guide] ?? SESSION_INSTRUCTIONS.verification;
  const catalog = ileWorkCanvasCommandsFor(guide).filter(
    (command) => !(dictating && command.id === "draw"),
  );
  return (
    <div data-session-guide={guide} className="flex flex-col overflow-hidden bg-black text-white">
      <div data-session-guide-tabs className="flex shrink-0 border-b border-white/30 bg-black">
        <div
          role="tablist"
          className="grid min-w-0 flex-1 grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            data-session-guide-tab="commands"
            aria-selected={commandsOpen}
            onClick={() => {
              setTab("commands");
            }}
            className={`${TAB_CLASS} ${commandsOpen ? "bg-white text-black" : "text-white/40 hover:text-white"}`}
          >
            commands
          </button>
          <button
            type="button"
            role="tab"
            data-session-guide-tab="help"
            aria-selected={tab === "help"}
            onClick={() => {
              setTab("help");
            }}
            className={`${TAB_CLASS} ${tab === "help" ? "bg-white text-black" : "text-white/40 hover:text-white"}`}
          >
            help
          </button>
        </div>
      </div>
      {commandsOpen ? (
        <div data-session-commands className="relative flex flex-col overflow-hidden">
          {inertCommands ? (
            <div data-session-commands-inert="" className="absolute inset-0 z-10" aria-hidden />
          ) : null}
          <div className="grid shrink-0 grid-cols-2 gap-0.5 px-1.5 pt-0.5">
            {catalog.map((command) => {
              const needsSelection = ileWorkCanvasCommandNeedsSelection(command.id);
              const ready =
                inertCommands ||
                (Boolean(bridge) && (!needsSelection || bridge?.selectionActive));
              return (
                <button
                  key={command.id}
                  type="button"
                  data-session-command={command.id}
                  title={`${command.tooltip} ${ileWorkCanvasCommandShortcutLabel(command.shortcut)}`}
                  aria-label={command.label}
                  disabled={!ready}
                  onClick={() => {
                    if (inertCommands || !ready || !bridge) return;
                    bridge.run(command.id);
                  }}
                  className={ILE_CANVAS_COMMAND_SIDEBAR_CLASS}
                >
                  <CommandMark
                    id={command.id}
                    label={command.label}
                    className={ILE_CANVAS_COMMAND_SIDEBAR_MARK_CLASS}
                  />
                  <span className="min-w-0 truncate">{command.label}</span>
                </button>
              );
            })}
            <IleCanvasDictateButton
              plate
              transcript={bridge?.dictate?.transcript ?? ""}
              getLiveTranscript={bridge?.dictate?.getLiveTranscript}
              onLiveText={(text) => bridge?.dictate?.write(text, false)}
              onCommit={(text) => bridge?.dictate?.write(text, true)}
              onRun={(text) => bridge?.dictate?.run(text)}
              onActiveChange={(active) => {
                setDictating(active);
                bridge?.dictate?.onActive?.(active);
              }}
            />
            <IleCanvasPointerButton
              plate
              active={Boolean(bridge?.pointer?.active)}
              disabled={!inertCommands && !bridge?.pointer}
              onToggle={() => {
                if (inertCommands) return;
                bridge?.pointer?.toggle();
              }}
            />
          </div>
          <div className="flex shrink-0 flex-col gap-1 px-1.5 pb-2 pt-1">
            <AutoLayoutToggle
              enabled={Boolean(bridge?.autoLayout?.enabled)}
              disabled={!inertCommands && !bridge?.autoLayout}
              onToggle={() => {
                if (inertCommands) return;
                bridge?.autoLayout?.toggle();
              }}
            />
          </div>
        </div>
      ) : (
        <div data-session-instructions className="flex max-h-56 flex-col overflow-hidden">
          <div className="overflow-y-auto px-3 py-3">
            {text.split("\n\n").map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mb-3 font-mono text-[12px] leading-snug text-white/85 last:mb-0">
                {paragraph}
              </p>
            ))}
          </div>
          {canvasCommands ? (
            <div className="shrink-0 border-t border-white/20 px-3 py-2">
              <button
                type="button"
                data-session-command-cheatsheet-open
                onClick={() => setCheatsheetOpen(true)}
                className="w-full border border-white/40 bg-black px-2 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:border-white hover:bg-neutral-950"
              >
                {ILE_WORK_CANVAS_CHEATSHEET_LABEL}
              </button>
            </div>
          ) : null}
        </div>
      )}
      <SessionCommandCheatsheet
        guide={guide}
        open={cheatsheetOpen}
        onClose={() => setCheatsheetOpen(false)}
      />
    </div>
  );
}
