import { describe, expect, it } from "vitest";
import { THINK_CANVAS_BOARDS } from "@/lib/think-canvas-boards";
import {
  defaultThinkCanvasBoardTitle,
  firstThinkCanvasBoardText,
  mergeThinkCanvasBoards,
  parseSavedThinkCanvasBoards,
  saveThinkCanvasBoard,
  thinkCanvasBoardAddedStamp,
  upsertSavedThinkCanvasBoard,
  type ThinkCanvasBoardStorage,
} from "@/lib/think-canvas-saved-boards";
import { encodeThinkCanvasHash, THINK_CANVAS_HASH_PREFIX } from "@/lib/work-canvas/work-canvas-url";
import { serializeIleWorkCanvasScene } from "@/lib/work-canvas/work-canvas";
import { readRepo } from "../helpers/surface-source";

function memoryStorage(initial: Record<string, string> = {}): ThinkCanvasBoardStorage & {
  data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key]! : null;
    },
    setItem(key, value) {
      data[key] = value;
    },
  };
}

describe("think-canvas saved boards", () => {
  it("names a board from the first text mark or the date", () => {
    expect(
      firstThinkCanvasBoardText({
        elements: [
          { type: "rectangle", isDeleted: false },
          { type: "text", isDeleted: true, text: "gone" },
          { type: "text", text: "  Hello\nworld  " },
        ],
      }),
    ).toBe("Hello world");
    expect(defaultThinkCanvasBoardTitle({ text: "Hello world this is a very long title that should be clipped for the list" }).length).toBe(60);
    expect(defaultThinkCanvasBoardTitle({ now: new Date(2026, 11, 3, 12, 0) })).toBe("Board 2026-12-03");
    expect(thinkCanvasBoardAddedStamp(new Date(2026, 11, 3, 9, 5))).toBe("2026-12-03 09:05");
  });

  it("upserts a named snapshot without dropping other saved boards", () => {
    const hash = `${THINK_CANVAS_HASH_PREFIX}abc`;
    const first = upsertSavedThinkCanvasBoard([], {
      title: "Alpha",
      hash: `#${hash}`,
      now: new Date(2026, 11, 3, 10, 0),
      id: "local-1",
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = upsertSavedThinkCanvasBoard(first.boards, {
      title: "Beta",
      hash: `${THINK_CANVAS_HASH_PREFIX}def`,
      now: new Date(2026, 11, 3, 11, 0),
      id: "local-2",
    });
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.boards.map((board) => board.id)).toEqual(["local-2", "local-1"]);
    const renamed = upsertSavedThinkCanvasBoard(second.boards, {
      title: "Alpha 2",
      hash,
      now: new Date(2026, 11, 3, 12, 0),
    });
    expect(renamed.ok).toBe(true);
    if (!renamed.ok) return;
    expect(renamed.board.id).toBe("local-1");
    expect(renamed.board.title).toBe("Alpha 2");
    expect(renamed.boards).toHaveLength(2);
    expect(renamed.boards[0]?.id).toBe("local-1");
  });

  it("rejects empty or foreign hashes", () => {
    expect(upsertSavedThinkCanvasBoard([], { title: "Nope", hash: "" }).ok).toBe(false);
    expect(upsertSavedThinkCanvasBoard([], { title: "Nope", hash: "other.abc" }).ok).toBe(false);
  });

  it("persists through storage and lists saved boards above the catalog", async () => {
    const scene = serializeIleWorkCanvasScene({
      elements: [{ type: "text", id: "keep", x: 0, y: 0, text: "share me", originalText: "share me" }],
      appState: {},
      files: {},
    });
    const encoded = await encodeThinkCanvasHash(scene);
    expect(encoded.kind).toBe("ok");
    const storage = memoryStorage();
    const saved = saveThinkCanvasBoard(
      { title: "My board", hash: encoded.hash, now: new Date(2026, 11, 3, 8, 0) },
      storage,
    );
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    const parsed = parseSavedThinkCanvasBoards(storage.getItem("think-canvas.savedBoards"));
    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.title).toBe("My board");
    expect(parsed[0]?.hash.startsWith(THINK_CANVAS_HASH_PREFIX)).toBe(true);
    const listed = mergeThinkCanvasBoards(THINK_CANVAS_BOARDS, parsed);
    expect(listed[0]?.id).toBe(saved.board.id);
    expect(listed[0]?.origin).toBe("local");
    expect(listed.some((board) => board.id === THINK_CANVAS_BOARDS[0]?.id)).toBe(true);
  });

  it("reports quota failures instead of throwing", () => {
    const storage: ThinkCanvasBoardStorage = {
      getItem() {
        return "[]";
      },
      setItem() {
        throw new Error("quota");
      },
    };
    const result = saveThinkCanvasBoard(
      { title: "Big", hash: `${THINK_CANVAS_HASH_PREFIX}abc` },
      storage,
    );
    expect(result).toEqual({ ok: false, reason: "quota" });
  });

  it("wires Save board on the canvas and reads saved boards in the directory", () => {
    const app = readRepo("components/think-canvas-app.tsx");
    expect(app).toContain("ThinkCanvasSaveBoard");
    expect(app).toContain("flushHash");
    expect(app).toContain("encodeThinkCanvasHash");
    expect(app).toContain("replaceThinkCanvasLocationHash");
    expect(app).not.toContain("data-think-canvas-copy-link");
    const save = readRepo("components/think-canvas-save-board.tsx");
    expect(save).toContain("data-think-canvas-save-board");
    expect(save).toContain("saveThinkCanvasBoard");
    expect(save).toContain("fixed bottom-2");
    expect(save).not.toContain("flex-col-reverse");
    const directory = readRepo("components/think-canvas-directory.tsx");
    expect(directory).toContain("listThinkCanvasDirectoryBoards");
    expect(directory).toContain("data-think-canvas-board-origin");
  });
});
