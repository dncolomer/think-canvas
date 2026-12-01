"use client";

import "katex/dist/katex.min.css";
import { useLayoutEffect, useState, type MutableRefObject } from "react";
import { createPortal } from "react-dom";
import { ILE_WORK_CANVAS_LATEX_OVERLAY, type IleWorkCanvasLatexTarget } from "@/lib/work-canvas/work-canvas-latex";

/**
 * Mount KaTeX overlays inside `.excalidraw` at z-index 3 — above the
 * canvases (1–2) and below `.layer-ui__wrapper` (4) — so toolbars stay
 * visible. A sibling overlay on the host paints over all Excalidraw chrome.
 */
function ensureLatexMount(host: HTMLElement): HTMLElement | null {
  const root = host.querySelector(".excalidraw") as HTMLElement | null;
  if (!root) return null;
  let mount = host.querySelector("[data-ile-canvas-latex-root]") as HTMLElement | null;
  if (!mount) {
    mount = document.createElement("div");
    mount.setAttribute("data-ile-canvas-latex-root", "");
  }
  const ui = root.querySelector(".layer-ui__wrapper");
  if (ui) {
    if (mount.parentElement !== root || mount.nextElementSibling !== ui) {
      root.insertBefore(mount, ui);
    }
  } else if (mount.parentElement !== root) {
    root.appendChild(mount);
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
  items: readonly IleWorkCanvasLatexTarget[];
  hostByIdRef: MutableRefObject<Map<string, HTMLDivElement>>;
  hostRef: MutableRefObject<HTMLElement | null>;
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
      // Always watch the host with subtree so dynamic Excalidraw mount is seen.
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
      hostRef.current?.querySelector("[data-ile-canvas-latex-root]")?.remove();
    };
  }, [boardReady, hostRef]);

  useLayoutEffect(() => {
    if (!mount || !items.length) return;
    onNodesReady?.();
  }, [items, mount, onNodesReady]);

  if (!items.length || !mount) return null;

  return createPortal(
    <div
      data-ile-canvas-latex-layer=""
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {items.map((item) => (
        <div
          key={item.id}
          ref={(node) => {
            if (node) hostByIdRef.current.set(item.id, node);
            else hostByIdRef.current.delete(item.id);
          }}
          data-ile-canvas-latex={item.id}
          className={`${ILE_WORK_CANVAS_LATEX_OVERLAY} absolute origin-top-left`}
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
