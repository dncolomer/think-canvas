"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UnsysCanvasHostCommand } from "@/lib/work-canvas/work-canvas-commands";

const ExtraCommandsContext = createContext<readonly UnsysCanvasHostCommand[]>([]);

export function ExtraCommandsProvider({
  commands,
  children,
}: {
  commands?: readonly UnsysCanvasHostCommand[];
  children: ReactNode;
}) {
  return (
    <ExtraCommandsContext.Provider value={commands ?? []}>
      {children}
    </ExtraCommandsContext.Provider>
  );
}

export function useExtraCommands(): readonly UnsysCanvasHostCommand[] {
  return useContext(ExtraCommandsContext);
}
