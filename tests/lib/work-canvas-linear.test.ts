import { describe, expect, it } from "vitest";
import {
  convertToExcalidrawElements,
  ileWorkCanvasMarkRect,
  normalizeIleWorkCanvasLinearElement,
  serializeIleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas";
import { sanitizeSceneData } from "@/components/excalidraw-canvas/sanitize-scene";

describe("linear element normalization", () => {
  it("shifts arrow/line points so the first is [0, 0] without moving the stroke", () => {
    const [arrow] = convertToExcalidrawElements([
      {
        type: "arrow",
        x: 40,
        y: 80,
        points: [
          [12, 4],
          [60, 40],
        ],
      },
    ]);
    expect(arrow).toBeTruthy();
    expect(arrow!.points?.[0]).toEqual([0, 0]);
    expect(arrow!.points?.[1]).toEqual([48, 36]);
    expect(arrow!.x).toBe(52);
    expect(arrow!.y).toBe(84);

    const [bracket] = convertToExcalidrawElements([
      {
        type: "line",
        x: 100,
        y: 50,
        width: 8,
        height: 40,
        points: [
          [8, 0],
          [0, 0],
          [0, 40],
          [8, 40],
        ],
      },
    ]);
    expect(bracket!.points?.[0]).toEqual([0, 0]);
    expect(bracket!.x).toBe(108);
    expect(bracket!.y).toBe(50);
    expect(ileWorkCanvasMarkRect(bracket!)).toEqual({
      minX: 100,
      minY: 50,
      maxX: 108,
      maxY: 90,
    });
  });

  it("leaves an already-normalized arrow in place", () => {
    const [arrow] = convertToExcalidrawElements([
      {
        type: "arrow",
        x: 10,
        y: 20,
        points: [
          [0, 0],
          [30, 0],
        ],
      },
    ]);
    expect(arrow!.x).toBe(10);
    expect(arrow!.y).toBe(20);
    expect(arrow!.points).toEqual([
      [0, 0],
      [30, 0],
    ]);
    expect(normalizeIleWorkCanvasLinearElement(arrow!)).toBe(arrow);
  });

  it("normalizes persisted and opened scenes before Excalidraw sees them", () => {
    const stored = {
      type: "line",
      id: "ln1",
      x: 20,
      y: 10,
      width: 8,
      height: 40,
      angle: 0,
      strokeColor: "#000",
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: 1,
      strokeStyle: "solid",
      roughness: 0,
      opacity: 100,
      groupIds: [],
      frameId: null,
      roundness: null,
      seed: 1,
      version: 1,
      versionNonce: 1,
      isDeleted: false,
      boundElements: null,
      updated: 1,
      link: null,
      locked: false,
      points: [
        [8, 0],
        [0, 0],
        [0, 40],
        [8, 40],
      ],
    };
    const serialized = serializeIleWorkCanvasScene({
      elements: [stored],
      appState: {},
      files: {},
    });
    expect(serialized.elements[0]!.points?.[0]).toEqual([0, 0]);
    expect(serialized.elements[0]!.x).toBe(28);

    const opened = sanitizeSceneData({
      elements: [stored as never],
      appState: {},
      files: {},
    });
    expect(opened.elements[0]!.points?.[0]).toEqual([0, 0]);
    expect(opened.elements[0]!.x).toBe(28);
  });
});
