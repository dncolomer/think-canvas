import { withoutBranchNotes } from "@/lib/session-branch-model";
import { unsysCanvasRestoreLatexSourceGlyphs } from "@/lib/work-canvas/work-canvas-latex";
import {
  unsysCanvasPersistableAppState,
  unsysCanvasWithScrollToContent,
  normalizeUnsysCanvasElements,
  withUnsysCanvasGridAppState,
  type UnsysCanvasChrome,
  type UnsysCanvasGridAppStateOptions,
  type UnsysCanvasScene,
} from "@/lib/work-canvas/work-canvas";

export type SanitizeSceneOptions = UnsysCanvasGridAppStateOptions;

// Excalidraw's appState contains runtime-only fields like collaborators
// (a Map) that do not survive JSON storage. Persist only restorable state.
function sanitizeSceneData(
  scene: Partial<UnsysCanvasScene> | null | undefined,
  options?: SanitizeSceneOptions,
): UnsysCanvasScene {
  if (!scene) {
    return {
      elements: [],
      appState: withUnsysCanvasGridAppState({}, options),
      files: {},
    };
  }
  return {
    elements: normalizeUnsysCanvasElements(
      unsysCanvasRestoreLatexSourceGlyphs(scene.elements ?? []),
    ),
    appState: withUnsysCanvasGridAppState(
      unsysCanvasPersistableAppState(scene.appState),
      options,
    ),
    files: scene.files ?? {},
  };
}

export function openCanvasScene(
  scene: UnsysCanvasScene | null | undefined,
  scrollToContent: boolean,
  chrome?: UnsysCanvasChrome | null,
) {
  const clean = sanitizeSceneData(scene, {
    migrateLegacyStrokeWidth: true,
    migrateLegacyRoundness: true,
    chrome,
  });
  const next = {
    ...clean,
    elements: withoutBranchNotes(clean.elements ?? []),
  };
  return scrollToContent ? unsysCanvasWithScrollToContent(next) : next;
}

export { sanitizeSceneData };
