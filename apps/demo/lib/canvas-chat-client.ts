/**
 * Canvas chat from the browser. Local `next dev` still posts to `/api/canvas-chat`.
 * GitHub Pages has no API routes, so it talks to the xAI-compatible endpoint
 * with the Settings key.
 */
import {
  CANVAS_CHAT_PATH,
  unsysCanvasChatHeaders,
  type UnsysCanvasLocalSettings,
} from "@/lib/ai/local-settings";
import { errorMessageFromBody } from "@/lib/api-error-envelope";
import { TUTOR_CANVAS_VOICE } from "@/lib/prompt-kernel/tutor-voice";
import {
  unsysCanvasAskFromSessionChat,
  parseUnsysCanvasAskReply,
  buildUnsysCanvasCommandUserMessage,
  unsysCanvasTurnContextMessage,
  unsysCanvasXaiFetchTimeout,
  unsysCanvasXaiMaxTokens,
  unsysCanvasXaiNeedsBoardContext,
  type UnsysCanvasAskKind,
  type UnsysCanvasElement,
  type UnsysCanvasScene,
} from "unsys-canvas/core";
import { unsysCanvasXaiModel } from "@/lib/xai-models";
import {
  DEFAULT_REASONING_EFFORT,
  modelSendsReasoningEffort,
} from "@/lib/xai-models";

export type CanvasChatRequestInput = {
  prompt: string;
  selectedElements: UnsysCanvasElement[];
  scene: UnsysCanvasScene;
  kind?: UnsysCanvasAskKind;
  settings: UnsysCanvasLocalSettings;
};

export function canvasChatUsesClient(): boolean {
  return process.env.NEXT_PUBLIC_CANVAS_CHAT_CLIENT === "1";
}

export function buildCanvasChatUserText(input: CanvasChatRequestInput): string {
  const canvasAskKind = input.kind ?? "ask";
  return [
    buildUnsysCanvasCommandUserMessage({
      kind: canvasAskKind,
      prompt: input.prompt,
      selectedElements: input.selectedElements,
      scene: input.scene,
    }),
    unsysCanvasXaiNeedsBoardContext(canvasAskKind)
      ? unsysCanvasTurnContextMessage(input.scene, { kind: canvasAskKind })
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function requestCanvasChat(input: CanvasChatRequestInput) {
  if (canvasChatUsesClient()) return requestCanvasChatDirect(input);
  return requestCanvasChatViaApi(input);
}

async function requestCanvasChatViaApi(input: CanvasChatRequestInput) {
  const response = await fetch(CANVAS_CHAT_PATH, {
    method: "POST",
    headers: unsysCanvasChatHeaders(input.settings),
    body: JSON.stringify({
      thought: input.prompt,
      canvasAskKind: input.kind ?? "ask",
      workCanvasScene: input.scene,
      selectedElements: input.selectedElements,
    }),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  return unsysCanvasAskFromSessionChat({
    ok: response.ok,
    message: data.message,
    canvasElements: data.canvasElements,
    raw: data.raw,
    errorMessage: errorMessageFromBody(data, "Canvas chat failed"),
  });
}

async function requestCanvasChatDirect(input: CanvasChatRequestInput) {
  const apiKey = String(input.settings.apiKey || "").trim();
  if (!apiKey) {
    return unsysCanvasAskFromSessionChat({
      ok: false,
      errorMessage:
        "No API key. Paste an xAI key in Settings. GitHub Pages cannot use a server .env file.",
    });
  }

  const canvasAskKind = input.kind ?? "ask";
  const model = unsysCanvasXaiModel(canvasAskKind);
  const baseURL = String(input.settings.baseUrl || "").replace(/\/+$/, "") || "https://api.x.ai/v1";
  const timeout = unsysCanvasXaiFetchTimeout(canvasAskKind);
  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: `${TUTOR_CANVAS_VOICE}\nReply as JSON with a "text" field.` },
      { role: "user", content: buildCanvasChatUserText(input) },
    ],
    max_tokens: unsysCanvasXaiMaxTokens(canvasAskKind),
    temperature: 0.55,
    response_format: { type: "json_object" },
  };
  if (modelSendsReasoningEffort(model)) {
    body.reasoning_effort = DEFAULT_REASONING_EFFORT;
  }

  try {
    const response = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      return unsysCanvasAskFromSessionChat({
        ok: false,
        errorMessage: xaiErrorMessage(data, `Canvas chat failed (${response.status})`),
      });
    }
    const askReply = choiceContent(data);
    if (!askReply) {
      return unsysCanvasAskFromSessionChat({
        ok: false,
        errorMessage: "Canvas chat returned an empty reply.",
      });
    }
    const canvasReply = parseUnsysCanvasAskReply(askReply);
    return unsysCanvasAskFromSessionChat({
      ok: true,
      message: canvasReply.message || askReply.trim(),
      canvasElements: canvasReply.canvasElements,
      raw: canvasReply.raw,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Canvas chat failed";
    const corsHint = /failed to fetch|networkerror|cors/i.test(message)
      ? " The xAI endpoint blocked this browser request. Use local `npm run dev` for AI commands, or a CORS-enabled compatible base URL in Settings."
      : "";
    return unsysCanvasAskFromSessionChat({
      ok: false,
      errorMessage: `${message}.${corsHint}`.trim(),
    });
  }
}

function choiceContent(data: Record<string, unknown>): string {
  const choices = Array.isArray(data.choices) ? data.choices : [];
  const first = choices[0];
  if (!first || typeof first !== "object") return "";
  const message = (first as { message?: { content?: unknown } }).message;
  return typeof message?.content === "string" ? message.content : "";
}

function xaiErrorMessage(data: Record<string, unknown>, fallback: string): string {
  const err = data.error;
  if (typeof err === "string" && err.trim()) return err.trim();
  if (err && typeof err === "object") {
    const message = (err as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message.trim();
  }
  return fallback;
}
