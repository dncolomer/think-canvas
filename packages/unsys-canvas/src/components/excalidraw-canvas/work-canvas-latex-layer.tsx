"use client";

import "katex/dist/katex.min.css";
import { useLayoutEffect, useState, type MutableRefObject } from "react";
import { createPortal } from "react-dom";
import { UNSYS_CANVAS_LATEX_OVERLAY, type UnsysCanvasLatexTarget } from "@/lib/work-canvas/work-canvas-latex";

/**
 * Mount KaTeX overlays inside `.excalidraw` at z-index 0 — under the canvases
 * (1–2) and `.layer-ui__wrapper` (4) — so freedraw strokes paint over math.
 */
function ensureLatexMount(host: HTMLElement): HTMLElement | null {
  const root = host.querySelector(".excalidraw") as HTMLElement | null;
  if (!root) return null;
  let mount = host.querySelector("[data-unsys-canvas-canvas-latex-root]") as HTMLElement | null;
  if (!mount) {
    mount = document.createElement("div");
    mount.setAttribute("data-unsys-canvas-canvas-latex-root", "");
  }
  if (mount.parentElement !== root || root.firstElementChild !== mount) {
    root.insertBefore(mount, root.firstElementChild);
  }
  return mount;
}

export function WorkCanvasLatexLayer({
  items,
  hostByIdRef,
  hostRef,
  boardReady = false,
  onNodesReady,
}: {
  items: readonly UnsysCanvasLatexTarget[];
  hostByIdRef: MutableRefObject<Map<string, HTMLDivElement>>;
  hostRef: { current: HTMLElement | null };
  /** True once Excalidraw has been asked to mount (`.excalidraw` may appear shortly after). */
  boardReady?: boolean;
  /** Re-place after portal mount so nodes are not left at 0,0 over the menu. */
  onNodesReady?: () => void;
}) {
  const [mount, setMount] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    let cancelled = false;
    let raf = 0;
    let observed: HTMLElement | null = null;

    const sync = () => {
      if (cancelled) return null;
      const host = hostRef.current;
      if (!host) return null;
      const next = ensureLatexMount(host);
      setMount((prev) => (prev === next ? prev : next));
      return next;
    };

    const observer = new MutationObserver(() => {
      sync();
    });

    const attach = (host: HTMLElement) => {
      if (observed === host) return;
      observer.disconnect();
      observed = host;
      observer.observe(host, { childList: true, subtree: true });
    };

    const poll = () => {
      if (cancelled) return;
      const host = hostRef.current;
      if (host) attach(host);
      if (sync()) return;
      raf = window.requestAnimationFrame(poll);
    };

    poll();

    return () => {
      cancelled = true;
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
      hostRef.current?.querySelector("[data-unsys-canvas-canvas-latex-root]")?.remove();
    };
  }, [boardReady, hostRef]);

  useLayoutEffect(() => {
    if (!mount || !items.length) return;
    onNodesReady?.();
  }, [items, mount, onNodesReady]);

  if (!items.length || !mount) return null;

  return createPortal(
    <div
      data-unsys-canvas-canvas-latex-layer=""
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {items.map((item) => (
        <div
          key={item.id}
          ref={(node) => {
            if (node) hostByIdRef.current.set(item.id, node);
            else hostByIdRef.current.delete(item.id);
          }}
          data-unsys-canvas-canvas-latex={item.id}
          className={`${UNSYS_CANVAS_LATEX_OVERLAY} absolute origin-top-left`}
          style={{
            left: 0,
            top: 0,
            width: item.width,
            minHeight: item.height,
            fontSize: item.fontSize,
          }}
          dangerouslySetInnerHTML={{ __html: item.html }}
        />
      ))}
    </div>,
    mount,
  );
}
