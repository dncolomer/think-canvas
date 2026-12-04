import { describe, expect, it } from "vitest";
import {
  decodeUnsysCanvasHash,
  encodeUnsysCanvasHash,
  UNSYS_CANVAS_HASH_PREFIX,
  unsysCanvasUrlSnapshot,
} from "@/lib/work-canvas/work-canvas-url";
import {
  emptyUnsysCanvasScene,
  serializeUnsysCanvasScene,
  type UnsysCanvasElement,
  type UnsysCanvasScene,
} from "@/lib/work-canvas/work-canvas";

function sceneOf(elements: Partial<UnsysCanvasElement>[], files?: UnsysCanvasScene["files"]): UnsysCanvasScene {
  return serializeUnsysCanvasScene({ elements, appState: { zoom: { value: 1 } }, files: files ?? {} });
}

describe("unsys-canvas URL hash snapshots", () => {
  it("encodes an empty board as no hash", async () => {
    const encoded = await encodeUnsysCanvasHash(emptyUnsysCanvasScene());
    expect(encoded).toEqual({ kind: "empty", hash: "" });
    expect(await decodeUnsysCanvasHash("")).toBeNull();
    expect(await decodeUnsysCanvasHash("#")).toBeNull();
  });

  it("round-trips live marks and drops deleted ones", async () => {
    const scene = sceneOf([
      { type: "text", id: "keep", x: 12, y: 24, text: "share me", originalText: "share me" },
      { type: "text", id: "gone", x: 0, y: 0, text: "old", isDeleted: true },
    ]);
    const encoded = await encodeUnsysCanvasHash(scene);
    expect(encoded.kind).toBe("ok");
    expect(encoded.hash.startsWith(`#${UNSYS_CANVAS_HASH_PREFIX}`)).toBe(true);
    const decoded = await decodeUnsysCanvasHash(encoded.hash);
    expect(decoded).not.toBeNull();
    const live = decoded!.elements.filter((el) => !el.isDeleted);
    expect(live.map((el) => el.id)).toEqual(["keep"]);
    expect(String(live[0]?.text || live[0]?.originalText)).toContain("share me");
    expect(unsysCanvasUrlSnapshot(scene).elements.map((el) => el.id)).toEqual(["keep"]);
  });

  it("rejects a truncated or foreign hash", async () => {
    expect(await decodeUnsysCanvasHash("#other.abc")).toBeNull();
    expect(await decodeUnsysCanvasHash(`#${UNSYS_CANVAS_HASH_PREFIX}%%%`)).toBeNull();
  });

  it("omits files when they blow the hash cap, then fails closed if marks still do", async () => {
    const bulky = sceneOf(
      [{ type: "image", id: "pic", x: 0, y: 0, width: 64, height: 64, fileId: "file-1" }],
      { "file-1": { id: "file-1", dataURL: `data:image/png;base64,${"A".repeat(800)}`, mimeType: "image/png" } },
    );
    const withFiles = await encodeUnsysCanvasHash(bulky);
    expect(withFiles.kind).toBe("ok");
    const omitted = await encodeUnsysCanvasHash(bulky, { maxHashLength: withFiles.hash.length - 1 });
    expect(omitted.kind).toBe("omitted-files");
    const decoded = await decodeUnsysCanvasHash(omitted.hash);
    expect(decoded?.elements.some((el) => el.id === "pic")).toBe(true);
    expect(Object.keys(decoded?.files || {})).toEqual([]);

    const wall = sceneOf([
      { type: "text", id: "wall", text: "x".repeat(4000), originalText: "x".repeat(4000) },
    ]);
    const tooLarge = await encodeUnsysCanvasHash(wall, { maxHashLength: 24 });
    expect(tooLarge).toEqual({ kind: "too-large", hash: "" });
  });

  it("keeps the existing tc1 / v:1 payload contract", async () => {
    const scene = sceneOf([{ type: "text", id: "keep", x: 1, y: 1, text: "hello", originalText: "hello" }]);
    const encoded = await encodeUnsysCanvasHash(scene);
    expect(encoded.hash.startsWith("#tc1.")).toBe(true);
    const decoded = await decodeUnsysCanvasHash(encoded.hash);
    expect(decoded?.elements[0]?.id).toBe("keep");
  });
});
