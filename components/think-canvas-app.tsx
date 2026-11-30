"use client";

import { useCallback, useState } from "react";
import { WorkCanvas } from "@/components/ExcalidrawCanvas";
import { SessionCommandBridgeProvider } from "@/components/session-view/session-command-bridge";
import { SessionGuidePanel } from "@/components/session-view/session-guide-panel";
import { SessionTopicCard } from "@/components/session-view/session-topic-card";
import { ThinkCanvasSettings } from "@/components/think-canvas-settings";
import {
  CANVAS_CHAT_PATH,
  readThinkCanvasLocalSettings,
  thinkCanvasChatHeaders,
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

export function ThinkCanvasApp() {
  const [scene, setScene] = useState<IleWorkCanvasScene>(() => emptyIleWorkCanvasScene());
  const [busy, setBusy] = useState(false);
  const speech = useThinkCanvasSpeech();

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

  return (
    <SessionCommandBridgeProvider>
      <div
        data-think-canvas-host
        className="flex h-screen min-h-0 w-full overflow-hidden bg-black text-white"
      >
        <aside
          data-think-canvas-rail
          data-session-sidebar
          className="flex w-64 shrink-0 flex-col overflow-hidden border-r border-white/20 bg-black pb-12"
        >
          <SessionTopicCard
            id="think-canvas"
            title="Think Canvas"
            subtitle="Select marks, then Simplify, Subdivide, Concepts, Do/run, or Refactor."
          />
          <ThinkCanvasSettings />
          <div className="shrink-0">
            <SessionGuidePanel guide="verification" />
          </div>
        </aside>
        <main className="min-h-0 min-w-0 flex-1">
          <WorkCanvas
            boardId="think-canvas"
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
        </main>
      </div>
    </SessionCommandBridgeProvider>
  );
}
