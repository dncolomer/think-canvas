import { describe, expect, it } from "vitest";
import {
  decodeThinkCanvasHash,
  encodeThinkCanvasHash,
  THINK_CANVAS_HASH_PREFIX,
  thinkCanvasUrlSnapshot,
} from "@/lib/work-canvas/work-canvas-url";
import {
  emptyIleWorkCanvasScene,
  serializeIleWorkCanvasScene,
  type IleWorkCanvasElement,
  type IleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas";
import { readRepo } from "../helpers/surface-source";

function sceneOf(elements: Partial<IleWorkCanvasElement>[], files?: IleWorkCanvasScene["files"]): IleWorkCanvasScene {
  return serializeIleWorkCanvasScene({ elements, appState: { zoom: { value: 1 } }, files: files ?? {} });
}

describe("think-canvas URL hash snapshots", () => {
  it("encodes an empty board as no hash", async () => {
    const encoded = await encodeThinkCanvasHash(emptyIleWorkCanvasScene());
    expect(encoded).toEqual({ kind: "empty", hash: "" });
    expect(await decodeThinkCanvasHash("")).toBeNull();
    expect(await decodeThinkCanvasHash("#")).toBeNull();
  });

  it("round-trips live marks and drops deleted ones", async () => {
    const scene = sceneOf([
      { type: "text", id: "keep", x: 12, y: 24, text: "share me", originalText: "share me" },
      { type: "text", id: "gone", x: 0, y: 0, text: "old", isDeleted: true },
    ]);
    const encoded = await encodeThinkCanvasHash(scene);
    expect(encoded.kind).toBe("ok");
    expect(encoded.hash.startsWith(`#${THINK_CANVAS_HASH_PREFIX}`)).toBe(true);
    const decoded = await decodeThinkCanvasHash(encoded.hash);
    expect(decoded).not.toBeNull();
    const live = decoded!.elements.filter((el) => !el.isDeleted);
    expect(live.map((el) => el.id)).toEqual(["keep"]);
    expect(String(live[0]?.text || live[0]?.originalText)).toContain("share me");
    expect(thinkCanvasUrlSnapshot(scene).elements.map((el) => el.id)).toEqual(["keep"]);
  });

  it("rejects a truncated or foreign hash", async () => {
    expect(await decodeThinkCanvasHash("#other.abc")).toBeNull();
    expect(await decodeThinkCanvasHash(`#${THINK_CANVAS_HASH_PREFIX}%%%`)).toBeNull();
  });

  it("omits files when they blow the hash cap, then fails closed if marks still do", async () => {
    const bulky = sceneOf(
      [{ type: "image", id: "pic", x: 0, y: 0, width: 64, height: 64, fileId: "file-1" }],
      { "file-1": { id: "file-1", dataURL: `data:image/png;base64,${"A".repeat(800)}`, mimeType: "image/png" } },
    );
    const withFiles = await encodeThinkCanvasHash(bulky);
    expect(withFiles.kind).toBe("ok");
    const omitted = await encodeThinkCanvasHash(bulky, { maxHashLength: withFiles.hash.length - 1 });
    expect(omitted.kind).toBe("omitted-files");
    const decoded = await decodeThinkCanvasHash(omitted.hash);
    expect(decoded?.elements.some((el) => el.id === "pic")).toBe(true);
    expect(Object.keys(decoded?.files || {})).toEqual([]);

    const wall = sceneOf([
      { type: "text", id: "wall", text: "x".repeat(4000), originalText: "x".repeat(4000) },
    ]);
    const tooLarge = await encodeThinkCanvasHash(wall, { maxHashLength: 24 });
    expect(tooLarge).toEqual({ kind: "too-large", hash: "" });
  });

  it("keeps the live board in the page URL from ThinkCanvasApp", () => {
    const app = readRepo("components/think-canvas-app.tsx");
    expect(app).toContain("encodeThinkCanvasHash");
    expect(app).toContain("readThinkCanvasHashFromLocation");
    expect(app).toContain("replaceThinkCanvasLocationHash");
    expect(app).not.toContain("data-think-canvas-copy-link");
    expect(app).toContain("hashchange");
    expect(readRepo("app/board/page.tsx")).toContain("ThinkCanvasApp");
  });
});
