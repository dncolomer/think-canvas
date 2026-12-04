"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WorkCanvas } from "@/components/ExcalidrawCanvas";
import { SessionCommandBridgeProvider } from "@/components/session-view/session-command-bridge";
import { SessionGuidePanel } from "@/components/session-view/session-guide-panel";
import { SessionTopicCard } from "@/components/session-view/session-topic-card";
import { ThinkCanvasSaveBoard } from "@/components/think-canvas-save-board";
import { ThinkCanvasSettings } from "@/components/think-canvas-settings";
import {
  CommandMark,
  ILE_CANVAS_COMMAND_STRIPE_CLASS,
  ILE_CANVAS_COMMAND_STRIPE_MARK_CLASS,
} from "@/components/excalidraw-canvas/command-plate";
import {
  readThinkCanvasLocalSettings,
  readThinkCanvasRailCollapsed,
  writeThinkCanvasRailCollapsed,
} from "@/lib/ai/local-settings";
import { requestCanvasChat } from "@/lib/canvas-chat-client";
import { thinkCanvasDirectoryHref } from "@/lib/think-canvas-boards";
import { useThinkCanvasSpeech } from "@/lib/think-canvas-speech";
import {
  emptyIleWorkCanvasScene,
  type IleWorkCanvasAskKind,
  type IleWorkCanvasElement,
  type IleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas";
import {
  encodeThinkCanvasHash,
  readThinkCanvasHashFromLocation,
  replaceThinkCanvasLocationHash,
} from "@/lib/work-canvas/work-canvas-url";

const HASH_WRITE_MS = 400;

export function ThinkCanvasApp() {
  const [scene, setScene] = useState<IleWorkCanvasScene>(() => emptyIleWorkCanvasScene());
  const [boardReady, setBoardReady] = useState(false);
  const [boardEpoch, setBoardEpoch] = useState(0);
  const [busy, setBusy] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const speech = useThinkCanvasSpeech();
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const lastWrittenHashRef = useRef<string | null>(null);
  const hashTimerRef = useRef<number | null>(null);

  const syncHash = useCallback(async (nextScene: IleWorkCanvasScene) => {
    const encoded = await encodeThinkCanvasHash(nextScene);
    lastWrittenHashRef.current = encoded.hash;
    replaceThinkCanvasLocationHash(encoded.hash);
    return encoded.hash;
  }, []);

  const flushHash = useCallback(async () => {
    if (hashTimerRef.current) {
      window.clearTimeout(hashTimerRef.current);
      hashTimerRef.current = null;
    }
    return syncHash(sceneRef.current);
  }, [syncHash]);

  const onAskSelected = useCallback(
    async (input: {
      prompt: string;
      selectedElements: IleWorkCanvasElement[];
      scene: IleWorkCanvasScene;
      kind?: IleWorkCanvasAskKind;
    }) => {
      setBusy(true);
      try {
        const settings = readThinkCanvasLocalSettings();
        return await requestCanvasChat({
          prompt: input.prompt,
          selectedElements: input.selectedElements,
          scene: input.scene,
          kind: input.kind,
          settings,
        });
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  useEffect(() => {
    setRailCollapsed(readThinkCanvasRailCollapsed());
  }, []);

  const toggleRailCollapsed = useCallback(() => {
    setRailCollapsed((current) => {
      const next = !current;
      writeThinkCanvasRailCollapsed(next);
      return next;
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const fromUrl = await readThinkCanvasHashFromLocation();
      if (cancelled) return;
      if (fromUrl) {
        setScene(fromUrl);
        lastWrittenHashRef.current = window.location.hash || "";
      }
      setBoardReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!boardReady) return;
    if (hashTimerRef.current) window.clearTimeout(hashTimerRef.current);
    hashTimerRef.current = window.setTimeout(() => {
      hashTimerRef.current = null;
      void syncHash(sceneRef.current);
    }, HASH_WRITE_MS);
    return () => {
      if (hashTimerRef.current) {
        window.clearTimeout(hashTimerRef.current);
        hashTimerRef.current = null;
      }
    };
  }, [boardReady, scene, syncHash]);

  useEffect(() => {
    const onHashChange = () => {
      const current = window.location.hash || "";
      if (current === (lastWrittenHashRef.current || "")) return;
      void (async () => {
        const fromUrl = await readThinkCanvasHashFromLocation(current);
        lastWrittenHashRef.current = current;
        setScene(fromUrl ?? emptyIleWorkCanvasScene());
        setBoardEpoch((value) => value + 1);
      })();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <SessionCommandBridgeProvider>
      <div
        data-think-canvas-host
        className="flex h-screen min-h-0 w-full overflow-hidden bg-black text-white"
      >
        <aside
          data-think-canvas-rail
          data-think-canvas-rail-collapsed={railCollapsed ? "true" : "false"}
          data-session-sidebar
          className={`flex min-h-0 shrink-0 flex-col overflow-y-auto border-r border-white/20 bg-black ${
            railCollapsed ? "w-12 items-center pb-2 pt-1" : "w-64"
          }`}
        >
          {railCollapsed ? (
            <SessionGuidePanel guide="verification" collapsed dictateListening={speech.listening} />
          ) : (
            <>
              <SessionTopicCard
                id="think-canvas"
                title="Think Canvas"
                subtitle="Select marks, then Simplify, Subdivide, Concepts, Do/run, or Refactor."
              />
              <ThinkCanvasSettings />
              <div className="shrink-0">
                <SessionGuidePanel guide="verification" dictateListening={speech.listening} />
              </div>
            </>
          )}
          <div
            data-think-canvas-rail-actions
            className={
              railCollapsed
                ? "mt-auto flex w-full flex-col items-center gap-0.5 px-1 pb-0.5 pt-1"
                : "mt-auto flex w-full shrink-0 flex-col border-t border-white/20"
            }
          >
            <button
              type="button"
              data-think-canvas-rail-toggle
              aria-pressed={railCollapsed}
              aria-label={railCollapsed ? "Expand sidebar" : "Minimize sidebar"}
              title={railCollapsed ? "Expand sidebar" : "Minimize sidebar"}
              onClick={toggleRailCollapsed}
              className={
                railCollapsed
                  ? ILE_CANVAS_COMMAND_STRIPE_CLASS
                  : "flex w-full shrink-0 items-center gap-2 border-b border-white/20 px-3 py-2 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white"
              }
            >
              <CommandMark
                id={railCollapsed ? "rail-expand" : "rail-collapse"}
                label={railCollapsed ? "Expand sidebar" : "Minimize sidebar"}
                className={railCollapsed ? ILE_CANVAS_COMMAND_STRIPE_MARK_CLASS : "h-3.5 w-3.5 shrink-0"}
              />
              {railCollapsed ? null : <span>Minimize</span>}
            </button>
            <a
              href={thinkCanvasDirectoryHref()}
              data-think-canvas-boards-link
              aria-label="Boards directory"
              title="Boards"
              className={
                railCollapsed
                  ? ILE_CANVAS_COMMAND_STRIPE_CLASS
                  : "flex w-full shrink-0 items-center gap-2 border-b border-white/20 px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white"
              }
            >
              <CommandMark
                id="boards"
                className={railCollapsed ? ILE_CANVAS_COMMAND_STRIPE_MARK_CLASS : "h-3.5 w-3.5 shrink-0"}
              />
              {railCollapsed ? null : <span>Boards</span>}
            </a>
            <ThinkCanvasSaveBoard
              scene={scene}
              railCollapsed={railCollapsed}
              flushHash={flushHash}
            />
          </div>
        </aside>
        <main className="min-h-0 min-w-0 flex-1">
          {boardReady ? (
            <WorkCanvas
              boardId={`think-canvas-${boardEpoch}`}
              initialSceneData={scene}
              onSceneChange={setScene}
              onAskSelected={onAskSelected}
              onCanvasPowActions={() => {}}
              heliosBusy={busy}
              sessionMarkMode="verification"
              dictateTranscript={speech.transcript}
              dictateListening={speech.listening}
              getLiveTranscript={speech.getLiveTranscript}
              onDictateActive={speech.onDictateActive}
            />
          ) : null}
        </main>
      </div>
    </SessionCommandBridgeProvider>
  );
}
