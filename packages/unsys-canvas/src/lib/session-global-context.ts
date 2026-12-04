export const UNSYS_SESSION_GLOBAL_CONTEXT_KEY = "session" as const;

export function resolveUnsysChapterContextKey(
  chapterId: string | null | undefined,
): string {
  const id = typeof chapterId === "string" ? chapterId.trim() : "";
  return id || UNSYS_SESSION_GLOBAL_CONTEXT_KEY;
}

export function unsysCanvasChapterCanvasInitialScene(workspace: {
  whiteboardSceneData?: unknown;
} | null | undefined): { elements?: unknown; appState?: unknown; files?: unknown } | null {
  const scene = workspace?.whiteboardSceneData;
  if (!scene || typeof scene !== "object") return null;
  return scene as { elements?: unknown; appState?: unknown; files?: unknown };
}

export function readUnsysFocusedChapterWorkspace(
  live: Record<string, { whiteboardSceneData?: unknown } | undefined>,
  cold: Record<string, { whiteboardSceneData?: unknown } | undefined> | null | undefined,
  focusedChapterId?: string | null,
): { whiteboardSceneData?: unknown } {
  const key = resolveUnsysChapterContextKey(focusedChapterId);
  return live[key] ?? cold?.[key] ?? live[UNSYS_SESSION_GLOBAL_CONTEXT_KEY] ?? {};
}

export function createUnsysSessionContextStore(
  initial?: Record<string, { whiteboardSceneData?: unknown }>,
) {
  let live = initial ?? {};
  return {
    read(chapterId?: string | null) {
      return live[resolveUnsysChapterContextKey(chapterId)] ?? { whiteboardSceneData: null };
    },
    write(
      chapterId: string | null | undefined,
      update: { whiteboardSceneData?: unknown },
    ) {
      const key = resolveUnsysChapterContextKey(chapterId);
      live = { ...live, [key]: { ...live[key], ...update } };
      return live;
    },
  };
}
