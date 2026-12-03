import { describe, expect, it } from "vitest";
import {
  THINK_CANVAS_BOARDS,
  thinkCanvasBlankBoardHref,
  thinkCanvasBoardHash,
  thinkCanvasBoardHref,
  thinkCanvasDirectoryHref,
} from "@/lib/think-canvas-boards";
import { decodeThinkCanvasHash, THINK_CANVAS_HASH_PREFIX } from "@/lib/work-canvas/work-canvas-url";
import { readRepo } from "../helpers/surface-source";

describe("think-canvas board directory", () => {
  it("parses hashes from full URLs and builds board hrefs", () => {
    expect(thinkCanvasBoardHash("http://localhost:3000/#tc1.abc")).toBe("tc1.abc");
    expect(thinkCanvasBoardHash("#tc1.abc")).toBe("tc1.abc");
    expect(thinkCanvasBoardHref("tc1.abc")).toBe("/board/#tc1.abc");
    expect(thinkCanvasBlankBoardHref()).toBe("/board/");
    expect(thinkCanvasDirectoryHref()).toBe("/");
  });

  it("stores a decodable first session board", async () => {
    expect(THINK_CANVAS_BOARDS.length).toBeGreaterThan(0);
    const first = THINK_CANVAS_BOARDS[0]!;
    expect(first.hash.startsWith(THINK_CANVAS_HASH_PREFIX)).toBe(true);
    const scene = await decodeThinkCanvasHash(first.hash);
    expect(scene).not.toBeNull();
    expect(scene!.elements.filter((el) => !el.isDeleted).length).toBeGreaterThan(0);
  });

  it("wires the directory home page and a boards link on the canvas", () => {
    expect(readRepo("app/page.tsx")).toContain("ThinkCanvasDirectory");
    expect(readRepo("app/board/page.tsx")).toContain("ThinkCanvasApp");
    const app = readRepo("components/think-canvas-app.tsx");
    expect(app).toContain("data-think-canvas-boards-link");
    expect(app).toContain("thinkCanvasDirectoryHref");
    const directory = readRepo("components/think-canvas-directory.tsx");
    expect(directory).toContain("data-think-canvas-directory");
    expect(directory).toContain("thinkCanvasBoardHref");
    expect(directory).toContain("listThinkCanvasDirectoryBoards");
    expect(readRepo("components/think-canvas-app.tsx")).toContain("ThinkCanvasSaveBoard");
  });
});
