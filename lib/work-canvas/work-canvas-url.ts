/**
 * Encode a work-canvas scene into the page URL hash so a board can be
 * bookmarked or shared. The hash never leaves the browser (not sent to the
 * server). API keys are not part of the payload.
 */
import {
  ileWorkCanvasHasLiveElements,
  serializeIleWorkCanvasScene,
  type IleWorkCanvasElement,
  type IleWorkCanvasFiles,
  type IleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas-scene";

export const THINK_CANVAS_HASH_PREFIX = "tc1." as const;

/** Soft cap for `#tc1…` so bookmarks still work in Chromium. */
export const THINK_CANVAS_MAX_HASH_LENGTH = 750_000;

export type ThinkCanvasUrlKind = "empty" | "ok" | "omitted-files" | "too-large";

export type ThinkCanvasUrlEncodeResult = {
  kind: ThinkCanvasUrlKind;
  /** Hash including `#`, or `""` when the URL should have no fragment. */
  hash: string;
};

type ThinkCanvasUrlPayloadV1 = {
  v: 1;
  elements: IleWorkCanvasElement[];
  appState?: IleWorkCanvasScene["appState"];
  files?: IleWorkCanvasFiles;
};

export function thinkCanvasUrlSnapshot(
  scene: IleWorkCanvasScene | null | undefined,
): IleWorkCanvasScene {
  const serialized = serializeIleWorkCanvasScene(scene);
  const elements = serialized.elements.filter((el) => el && !el.isDeleted);
  const usedFileIds = new Set(
    elements.map((el) => (typeof el.fileId === "string" ? el.fileId : "")).filter(Boolean),
  );
  const files: IleWorkCanvasFiles = {};
  for (const [id, file] of Object.entries(serialized.files || {})) {
    if (usedFileIds.has(id)) files[id] = file;
  }
  return {
    elements,
    appState: serialized.appState,
    files,
  };
}

export async function encodeThinkCanvasHash(
  scene: IleWorkCanvasScene | null | undefined,
  options?: { maxHashLength?: number },
): Promise<ThinkCanvasUrlEncodeResult> {
  const maxHashLength = options?.maxHashLength ?? THINK_CANVAS_MAX_HASH_LENGTH;
  const snapshot = thinkCanvasUrlSnapshot(scene);
  if (!ileWorkCanvasHasLiveElements(snapshot)) {
    return { kind: "empty", hash: "" };
  }

  const withFiles = await hashFromPayload({
    v: 1,
    elements: snapshot.elements,
    appState: snapshot.appState,
    files: Object.keys(snapshot.files).length ? snapshot.files : undefined,
  });
  if (withFiles && withFiles.length <= maxHashLength) {
    return { kind: "ok", hash: withFiles };
  }

  const withoutFiles = await hashFromPayload({
    v: 1,
    elements: snapshot.elements,
    appState: snapshot.appState,
  });
  if (withoutFiles && withoutFiles.length <= maxHashLength) {
    return { kind: "omitted-files", hash: withoutFiles };
  }

  return { kind: "too-large", hash: "" };
}

export async function decodeThinkCanvasHash(
  hash: string | null | undefined,
): Promise<IleWorkCanvasScene | null> {
  const payload = hashPayload(hash);
  if (!payload) return null;
  try {
    const bytes = await gunzipBytes(base64UrlToBytes(payload));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
    return sceneFromPayload(parsed);
  } catch {
    return null;
  }
}

export async function readThinkCanvasHashFromLocation(
  hash: string | null | undefined = typeof window === "undefined" ? "" : window.location.hash,
): Promise<IleWorkCanvasScene | null> {
  return decodeThinkCanvasHash(hash);
}

export function replaceThinkCanvasLocationHash(hash: string): void {
  if (typeof window === "undefined") return;
  const next = normalizeHash(hash);
  const current = window.location.hash || "";
  if (current === next) return;
  const url = `${window.location.pathname}${window.location.search}${next}`;
  window.history.replaceState(window.history.state, "", url);
}

function hashPayload(hash: string | null | undefined): string | null {
  const raw = String(hash || "").trim();
  const body = raw.startsWith("#") ? raw.slice(1) : raw;
  if (!body.startsWith(THINK_CANVAS_HASH_PREFIX)) return null;
  const payload = body.slice(THINK_CANVAS_HASH_PREFIX.length);
  return payload || null;
}

function normalizeHash(hash: string): string {
  if (!hash) return "";
  return hash.startsWith("#") ? hash : `#${hash}`;
}

async function hashFromPayload(payload: ThinkCanvasUrlPayloadV1): Promise<string | null> {
  try {
    const json = JSON.stringify(payload);
    const compressed = await gzipBytes(new TextEncoder().encode(json));
    return `#${THINK_CANVAS_HASH_PREFIX}${bytesToBase64Url(compressed)}`;
  } catch {
    return null;
  }
}

function sceneFromPayload(parsed: unknown): IleWorkCanvasScene | null {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const rec = parsed as Record<string, unknown>;
  if (rec.v !== 1) return null;
  if (!Array.isArray(rec.elements)) return null;
  return serializeIleWorkCanvasScene({
    elements: rec.elements,
    appState: rec.appState,
    files: rec.files,
  });
}

async function gzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([toArrayBuffer(bytes)]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function gunzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([toArrayBuffer(bytes)]).stream().pipeThrough(
    new DecompressionStream("gzip"),
  );
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  const chunk = 0x2000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
