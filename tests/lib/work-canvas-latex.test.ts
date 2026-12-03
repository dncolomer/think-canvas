import { describe, expect, it } from "vitest";
import { convertToExcalidrawElements } from "@/lib/work-canvas/work-canvas";
import { sanitizeSceneData } from "@/components/excalidraw-canvas/sanitize-scene";
import { readExcalidrawSurface, readRepo } from "../helpers/surface-source";
import {
  ILE_LATEX_SOURCE_OPACITY_KEY,
  ILE_WORK_CANVAS_LIVE_VIEW_BACKGROUND,
  ileWorkCanvasHideLatexSourceGlyphs,
  ileWorkCanvasLatexHtml,
  ileWorkCanvasLatexTargets,
  ileWorkCanvasPersistedViewBackground,
  ileWorkCanvasRestoreLatexSourceGlyphs,
  ileWorkCanvasWithLiveTransparentFill,
} from "@/lib/work-canvas/work-canvas-latex";

function latexText(id: string, text: string, opacity = 100) {
  const el = convertToExcalidrawElements([{ type: "text", text, x: 40, y: 40 }])[0]!;
  el.id = id;
  el.opacity = opacity;
  el.originalText = text;
  return el;
}

describe("work-canvas latex overlay", () => {
  it("renders inline math as KaTeX html", () => {
    const html = ileWorkCanvasLatexHtml("$E=mc^2$");
    expect(html).toContain("katex");
    expect(html).toContain("mord mathnormal");
    expect(html).toContain(">E<");
    expect(html).toContain(">2<");
    expect(html.toLowerCase()).not.toContain("$e=mc^2$");
  });

  it("hides source glyphs while the overlay is up and restores them for persist", () => {
    const source = latexText("math-1", "$E=mc^2$", 100);
    const targets = ileWorkCanvasLatexTargets([source]);
    expect(targets).toHaveLength(1);
    const hidden = ileWorkCanvasHideLatexSourceGlyphs([source], targets.map((item) => item.id));
    expect(hidden).not.toBeNull();
    expect(hidden![0]!.opacity).toBe(0);
    expect(hidden![0]!.customData?.[ILE_LATEX_SOURCE_OPACITY_KEY]).toBe(100);
    expect(ileWorkCanvasHideLatexSourceGlyphs(hidden, targets.map((item) => item.id))).toBeNull();

    const restored = ileWorkCanvasRestoreLatexSourceGlyphs(hidden);
    expect(restored[0]!.opacity).toBe(100);
    expect(restored[0]!.customData?.[ILE_LATEX_SOURCE_OPACITY_KEY]).toBeUndefined();

    const persisted = sanitizeSceneData({
      elements: hidden!,
      appState: { viewBackgroundColor: ILE_WORK_CANVAS_LIVE_VIEW_BACKGROUND },
      files: {},
    });
    expect(persisted.elements[0]!.opacity).toBe(100);
    expect(persisted.elements[0]!.customData?.[ILE_LATEX_SOURCE_OPACITY_KEY]).toBeUndefined();
  });

  it("keeps a stored board fill when the live canvas is transparent", () => {
    expect(
      ileWorkCanvasPersistedViewBackground({ viewBackgroundColor: "transparent" }, "#0a0a0a"),
    ).toBe("#0a0a0a");
    expect(
      ileWorkCanvasPersistedViewBackground({ viewBackgroundColor: "#f5f5f5" }, "#0a0a0a"),
    ).toBe("#f5f5f5");
    expect(ileWorkCanvasWithLiveTransparentFill({ appState: { viewBackgroundColor: "#f5f5f5" } }).appState.viewBackgroundColor).toBe(
      "transparent",
    );
  });

  it("portals KaTeX under Excalidraw canvases with a transparent overlay", () => {
    const surface = readExcalidrawSurface();
    expect(surface).toContain("createPortal");
    expect(surface).toContain("data-ile-canvas-latex-root");
    expect(surface).toContain("ILE_WORK_CANVAS_LIVE_VIEW_BACKGROUND");
    expect(surface).toContain("ileWorkCanvasHideLatexSourceGlyphs");
    expect(surface).toContain("ileWorkCanvasRestoreLatexSourceGlyphs");
    const css = readRepo("app/work-canvas-excalidraw-theme.css");
    expect(css).toContain("z-index: 0");
    expect(css).toContain("background: transparent");
    expect(css).not.toContain("background: #f4f4f5");
    expect(css).not.toContain("z-[18]");
  });
});
