"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { UnsysCanvasCommandId } from "@/lib/work-canvas/work-canvas-commands";

export type CanvasDictateApi = {
  transcript: string;
  getLiveTranscript?: () => string;
  write: (text: string, commit: boolean) => void;
  /** Stop recording and run Do/run on the dictate note. */
  run: (text: string) => void;
  onActive?: (active: boolean) => void;
};

export type CanvasCommandApi = {
  selectionActive: boolean;
  run: (id: UnsysCanvasCommandId) => void;
  dictate: CanvasDictateApi | null;
  /** Laser pointer mode. Click on, click again off. */
  pointer: { active: boolean; toggle: () => void } | null;
  /** Craft insight is unmounted. Always empty. */
  craft: { open: () => void } | null;
  autoLayout: { enabled: boolean; toggle: () => void } | null;
};

const CommandContext = createContext<CanvasCommandApi | null>(null);
const PublishCommandContext = createContext<(next: CanvasCommandApi | null) => void>(() => {});

export function CanvasCommandBridgeProvider({ children }: { children: ReactNode }) {
  const [commands, setCommands] = useState<CanvasCommandApi | null>(null);
  return (
    <PublishCommandContext.Provider value={setCommands}>
      <CommandContext.Provider value={commands}>{children}</CommandContext.Provider>
    </PublishCommandContext.Provider>
  );
}

export function useCanvasCommandApi(): CanvasCommandApi | null {
  return useContext(CommandContext);
}

export function usePublishCanvasCommandApi(): (next: CanvasCommandApi | null) => void {
  return useContext(PublishCommandContext);
}
