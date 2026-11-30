"use client";

import { useCallback, useState } from "react";
import { WorkCanvas } from "@/components/ExcalidrawCanvas";
import { SessionCommandBridgeProvider } from "@/components/session-view/session-command-bridge";
import { SessionGuidePanel } from "@/components/session-view/session-guide-panel";
import { ThinkCanvasSettings } from "@/components/think-canvas-settings";
import {
  CANVAS_CHAT_PATH,
  readThinkCanvasLocalSettings,
  thinkCanvasChatHeaders,
} from "@/lib/ai/local-settings";
import { errorMessageFromBody } from "@/lib/api-error-envelope";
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
          className="flex w-64 shrink-0 flex-col border-r border-white/20 bg-black"
        >
          <div className="shrink-0 border-b border-white/20 px-3 py-3">
            <h1 className="font-mono text-[12px] font-semibold uppercase tracking-[0.16em]">
              Think Canvas
            </h1>
            <p className="mt-1 font-mono text-[10px] leading-snug text-white/55">
              Empty board. Select marks, then Simplify, Subdivide, Concepts, Do/run, or
              Refactor.
            </p>
          </div>
          <ThinkCanvasSettings />
          <div className="min-h-0 flex-1">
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
            dictateTranscript=""
          />
        </main>
      </div>
    </SessionCommandBridgeProvider>
  );
}
