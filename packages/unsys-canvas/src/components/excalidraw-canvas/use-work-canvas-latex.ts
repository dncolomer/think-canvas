"use client";

import { useCallback, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import {
  commitScene,
  type LiveExcalidrawAPI,
  type LiveExcalidrawAppState,
} from "@/components/excalidraw-canvas/excalidraw-api";
import {
  unsysCanvasHideLatexSourceGlyphs,
  unsysCanvasLatexSignature,
  unsysCanvasLatexTargets,
  type UnsysCanvasLatexTarget,
} from "@/lib/work-canvas/work-canvas-latex";
import {
  unsysCanvasSceneToViewport,
  unsysCanvasViewportToHost,
  unsysCanvasZoomValue,
  type UnsysCanvasHostRect,
  type UnsysCanvasScene,
} from "@/lib/work-canvas/work-canvas";

function placeLatexNodes(
  items: readonly UnsysCanvasLatexTarget[],
  appState: LiveExcalidrawAppState,
  host: UnsysCanvasHostRect,
  nodes: Map<string, HTMLDivElement>,
) {
  const zoom = unsysCanvasZoomValue(appState);
  for (const item of items) {
    const node = nodes.get(item.id);
    if (!node) continue;
    const vp = unsysCanvasViewportToHost(
      unsysCanvasSceneToViewport({ x: item.x, y: item.y }, appState),
      host,
    );
    node.style.left = `${Math.round(vp.x)}px`;
    node.style.top = `${Math.round(vp.y)}px`;
    node.style.transform = `scale(${zoom})`;
    node.style.width = `${item.width}px`;
    node.style.minHeight = `${item.height}px`;
    node.style.fontSize = `${item.fontSize}px`;
  }
}

export function useWorkCanvasLatex(input: {
  sceneDataRef: MutableRefObject<UnsysCanvasScene | null>;
  canvasHostOrigin: () => UnsysCanvasHostRect;
  apiRef?: MutableRefObject<LiveExcalidrawAPI | null>;
  applyingRemoteRef?: MutableRefObject<boolean>;
  onLatexRender?: (items: readonly UnsysCanvasLatexTarget[]) => void;
}) {
  const { sceneDataRef, canvasHostOrigin, apiRef, applyingRemoteRef, onLatexRender } = input;
  const onLatexRenderRef = useRef(onLatexRender);
  onLatexRenderRef.current = onLatexRender;
  const [items, setItems] = useState<UnsysCanvasLatexTarget[]>([]);
  const hostByIdRef = useRef(new Map<string, HTMLDivElement>());
  const signatureRef = useRef("");
  const appStateRef = useRef<LiveExcalidrawAppState | null>(null);

  const syncLatexOverlay = useCallback(
    (appState: LiveExcalidrawAppState) => {
      appStateRef.current = appState;
      const next = unsysCanvasLatexTargets(sceneDataRef.current?.elements, appState);
      const signature = unsysCanvasLatexSignature(next);
      if (signature !== signatureRef.current) {
        signatureRef.current = signature;
        setItems(next);
        onLatexRenderRef.current?.(next);
      }
      placeLatexNodes(next, appState, canvasHostOrigin(), hostByIdRef.current);
      const api = apiRef?.current;
      const live = api?.getSceneElements() ?? sceneDataRef.current?.elements;
      const hidden = unsysCanvasHideLatexSourceGlyphs(
        live,
        next.map((item) => item.id),
      );
      if (hidden && api) {
        commitScene(api, { elements: hidden }, { applyingRemote: applyingRemoteRef });
      }
    },
    [apiRef, applyingRemoteRef, canvasHostOrigin, sceneDataRef],
  );

  const placeLatexOverlay = useCallback(() => {
    const appState = appStateRef.current;
    if (!appState) return;
    placeLatexNodes(items, appState, canvasHostOrigin(), hostByIdRef.current);
  }, [canvasHostOrigin, items]);

  useLayoutEffect(() => {
    placeLatexOverlay();
  }, [placeLatexOverlay]);

  return {
    latexItems: items,
    latexHostByIdRef: hostByIdRef,
    syncLatexOverlay,
    placeLatexOverlay,
  };
}
