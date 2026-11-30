"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WorkCanvas } from "@/components/ExcalidrawCanvas";
import { SessionCommandBridgeProvider } from "@/components/session-view/session-command-bridge";
import { SessionGuidePanel } from "@/components/session-view/session-guide-panel";
import { SessionTopicCard } from "@/components/session-view/session-topic-card";
import { ThinkCanvasSettings } from "@/components/think-canvas-settings";
import {
  CommandMark,
  ILE_CANVAS_COMMAND_STRIPE_CLASS,
  ILE_CANVAS_COMMAND_STRIPE_MARK_CLASS,
} from "@/components/excalidraw-canvas/command-plate";
import {
  CANVAS_CHAT_PATH,
  readThinkCanvasLocalSettings,
  readThinkCanvasRailCollapsed,
  thinkCanvasChatHeaders,
  writeThinkCanvasRailCollapsed,
} from "@/lib/ai/local-settings";
import { errorMessageFromBody } from "@/lib/api-error-envelope";
import { useThinkCanvasSpeech } from "@/lib/think-canvas-speech";
import {
  emptyIleWorkCanvasScene,
  ileWorkCanvasAskFromSessionChat,
  type IleWorkCanvasAskKind,
  type IleWorkCanvasElement,
  type IleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas";
import {
  encodeThinkCanvasHash,
  readThinkCanvasHashFromLocation,
  replaceThinkCanvasLocationHash,
  type ThinkCanvasUrlKind,
} from "@/lib/work-canvas/work-canvas-url";

const HASH_WRITE_MS = 400;

async function copyTextToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    /* execCommand fallback for locked-down clipboard */
  }
  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.top = "0";
  input.style.left = "-9999px";
  document.body.appendChild(input);
  input.select();
  input.setSelectionRange(0, text.length);
  const ok = document.execCommand("copy");
  input.remove();
  if (!ok) throw new Error("copy failed");
}

export function ThinkCanvasApp() {
  const [scene, setScene] = useState<IleWorkCanvasScene>(() => emptyIleWorkCanvasScene());
  const [boardReady, setBoardReady] = useState(false);
  const [boardEpoch, setBoardEpoch] = useState(0);
  const [busy, setBusy] = useState(false);
  const [shareKind, setShareKind] = useState<ThinkCanvasUrlKind>("empty");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "too-large" | "failed">("idle");
  const [railCollapsed, setRailCollapsed] = useState(false);
  const speech = useThinkCanvasSpeech();
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const lastWrittenHashRef = useRef<string | null>(null);
  const hashTimerRef = useRef<number | null>(null);
  const copyResetRef = useRef<number | null>(null);

  const syncHash = useCallback(async (nextScene: IleWorkCanvasScene) => {
    const encoded = await encodeThinkCanvasHash(nextScene);
    lastWrittenHashRef.current = encoded.hash;
    replaceThinkCanvasLocationHash(encoded.hash);
    setShareKind(encoded.kind);
    return encoded;
  }, []);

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
        const response = await fetch(CANVAS_CHAT_PATH, {
          method: "POST",
          headers: thinkCanvasChatHeaders(settings),
          body: JSON.stringify({
            thought: input.prompt,
            canvasAskKind: input.kind ?? "ask",
            workCanvasScene: input.scene,
            selectedElements: input.selectedElements,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
        return ileWorkCanvasAskFromSessionChat({
          ok: response.ok,
          message: data.message,
          canvasElements: data.canvasElements,
          raw: data.raw,
          errorMessage: errorMessageFromBody(data, "Canvas chat failed"),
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

  const copyBoardLink = useCallback(async () => {
    if (hashTimerRef.current) {
      window.clearTimeout(hashTimerRef.current);
      hashTimerRef.current = null;
    }
    const encoded = await syncHash(sceneRef.current);
    if (encoded.kind === "too-large") {
      setCopyState("too-large");
      return;
    }
    try {
      await copyTextToClipboard(window.location.href);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    if (copyResetRef.current) window.clearTimeout(copyResetRef.current);
    copyResetRef.current = window.setTimeout(() => {
      copyResetRef.current = null;
      setCopyState("idle");
    }, 2000);
  }, [syncHash]);

  const copyLabel =
    copyState === "copied"
      ? "Copied"
      : copyState === "too-large"
        ? "Too large for a URL"
        : copyState === "failed"
          ? "Copy failed"
          : "Copy link";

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
          className={`flex shrink-0 flex-col overflow-hidden border-r border-white/20 bg-black ${
            railCollapsed ? "w-12 items-center pb-2 pt-1" : "w-64 pb-12"
          }`}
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
          {railCollapsed ? (
            <SessionGuidePanel guide="verification" collapsed />
          ) : (
            <>
              <SessionTopicCard
                id="think-canvas"
                title="Think Canvas"
                subtitle="Select marks, then Simplify, Subdivide, Concepts, Do/run, or Refactor."
              />
              <ThinkCanvasSettings />
              <div className="shrink-0 border-b border-white/20 px-3 py-2">
                <button
                  type="button"
                  data-think-canvas-copy-link
                  data-think-canvas-share-kind={shareKind}
                  onClick={() => {
                    void copyBoardLink();
                  }}
                  className="w-full border border-white/30 px-2 py-1.5 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 hover:border-white hover:text-white"
                >
                  {copyLabel}
                </button>
                <p className="mt-2 font-mono text-[10px] leading-snug text-white/50">
                  {shareKind === "omitted-files"
                    ? "Link stored the marks. Pasted images were left out of the URL."
                    : shareKind === "too-large"
                      ? "This board is too large to store in the URL."
                      : "The board is stored in the page URL. Bookmark this tab or copy the link to share it."}
                </p>
              </div>
              <div className="shrink-0">
                <SessionGuidePanel guide="verification" />
              </div>
            </>
          )}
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
              getLiveTranscript={speech.getLiveTranscript}
              onDictateActive={speech.onDictateActive}
            />
          ) : null}
        </main>
      </div>
    </SessionCommandBridgeProvider>
  );
}
