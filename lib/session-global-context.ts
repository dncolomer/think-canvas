export const ILE_SESSION_GLOBAL_CONTEXT_KEY = "session" as const;

export function resolveIleChapterContextKey(
  chapterId: string | null | undefined,
): string {
  const id = typeof chapterId === "string" ? chapterId.trim() : "";
  return id || ILE_SESSION_GLOBAL_CONTEXT_KEY;
}

export function ileChapterCanvasInitialScene(workspace: {
  whiteboardSceneData?: unknown;
} | null | undefined): { elements?: unknown; appState?: unknown; files?: unknown } | null {
  const scene = workspace?.whiteboardSceneData;
  if (!scene || typeof scene !== "object") return null;
  return scene as { elements?: unknown; appState?: unknown; files?: unknown };
}

export function readIleFocusedChapterWorkspace(
  live: Record<string, { whiteboardSceneData?: unknown } | undefined>,
  cold: Record<string, { whiteboardSceneData?: unknown } | undefined> | null | undefined,
  focusedChapterId?: string | null,
): { whiteboardSceneData?: unknown } {
  const key = resolveIleChapterContextKey(focusedChapterId);
  return live[key] ?? cold?.[key] ?? live[ILE_SESSION_GLOBAL_CONTEXT_KEY] ?? {};
}

export function createIleSessionContextStore(
  initial?: Record<string, { whiteboardSceneData?: unknown }>,
) {
  let live = initial ?? {};
  return {
    read(chapterId?: string | null) {
      return live[resolveIleChapterContextKey(chapterId)] ?? { whiteboardSceneData: null };
    },
    write(
      chapterId: string | null | undefined,
      update: { whiteboardSceneData?: unknown },
    ) {
      const key = resolveIleChapterContextKey(chapterId);
      live = { ...live, [key]: { ...live[key], ...update } };
      return live;
    },
  };
}
