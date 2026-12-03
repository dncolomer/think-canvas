"use client";

import { useCallback, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import {
  commitScene,
  type LiveExcalidrawAPI,
  type LiveExcalidrawAppState,
} from "@/components/excalidraw-canvas/excalidraw-api";
import {
  ileWorkCanvasHideLatexSourceGlyphs,
  ileWorkCanvasLatexSignature,
  ileWorkCanvasLatexTargets,
  type IleWorkCanvasLatexTarget,
} from "@/lib/work-canvas/work-canvas-latex";
import {
  ileWorkCanvasSceneToViewport,
  ileWorkCanvasViewportToHost,
  ileWorkCanvasZoomValue,
  type IleWorkCanvasHostRect,
  type IleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas";

function placeLatexNodes(
  items: readonly IleWorkCanvasLatexTarget[],
  appState: LiveExcalidrawAppState,
  host: IleWorkCanvasHostRect,
  nodes: Map<string, HTMLDivElement>,
) {
  const zoom = ileWorkCanvasZoomValue(appState);
  for (const item of items) {
    const node = nodes.get(item.id);
    if (!node) continue;
    const vp = ileWorkCanvasViewportToHost(
      ileWorkCanvasSceneToViewport({ x: item.x, y: item.y }, appState),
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
  sceneDataRef: MutableRefObject<IleWorkCanvasScene | null>;
  canvasHostOrigin: () => IleWorkCanvasHostRect;
  apiRef?: MutableRefObject<LiveExcalidrawAPI | null>;
  applyingRemoteRef?: MutableRefObject<boolean>;
}) {
  const { sceneDataRef, canvasHostOrigin, apiRef, applyingRemoteRef } = input;
  const [items, setItems] = useState<IleWorkCanvasLatexTarget[]>([]);
  const hostByIdRef = useRef(new Map<string, HTMLDivElement>());
  const signatureRef = useRef("");
  const appStateRef = useRef<LiveExcalidrawAppState | null>(null);

  const syncLatexOverlay = useCallback(
    (appState: LiveExcalidrawAppState) => {
      appStateRef.current = appState;
      const next = ileWorkCanvasLatexTargets(sceneDataRef.current?.elements, appState);
      const signature = ileWorkCanvasLatexSignature(next);
      if (signature !== signatureRef.current) {
        signatureRef.current = signature;
        setItems(next);
      }
      placeLatexNodes(next, appState, canvasHostOrigin(), hostByIdRef.current);
      const api = apiRef?.current;
      const live = api?.getSceneElements() ?? sceneDataRef.current?.elements;
      const hidden = ileWorkCanvasHideLatexSourceGlyphs(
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
