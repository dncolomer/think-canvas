import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-error-envelope";
import { getChat, getPlatformChatConfig, resolveRequestChatApiKey } from "@/lib/ai/chat";
import { TUTOR_CANVAS_VOICE } from "@/lib/prompt-kernel/tutor-voice";
import {
  buildIleWorkCanvasCommandUserMessage,
  ileSessionChatCanvasReply,
  ileWorkCanvasTurnContextMessage,
  ileWorkCanvasXaiFetchTimeout,
  ileWorkCanvasXaiMaxTokens,
  ileWorkCanvasXaiModel,
  type IleWorkCanvasAskKind,
  type IleWorkCanvasScene,
} from "@/lib/work-canvas/work-canvas";
import { systemMessage, userMessage, type XaiResponse } from "@/lib/xai-client";

function asScene(value: unknown): IleWorkCanvasScene | null {
  if (!value || typeof value !== "object") return null;
  return value as IleWorkCanvasScene;
}

export async function handleCanvasChat(req: Request): Promise<Response> {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const thought = String(body.thought || body.prompt || "").trim();
    if (!thought) return jsonError(400, "thought is required");

    const headerKey = req.headers.get("x-ai-api-key");
    const apiKey = resolveRequestChatApiKey(headerKey);
    if (!apiKey) {
      return jsonError(
        401,
        "No API key. Set XAI_API_KEY or AI_API_KEY in .env.local, or paste a key in Settings.",
        "unauthorized",
      );
    }

    const headerBase = String(req.headers.get("x-ai-base-url") || "").trim();
    const platform = getPlatformChatConfig();
    const baseURL = headerBase.replace(/\/+$/, "") || platform.baseURL;
    const canvasAskKind =
      typeof body.canvasAskKind === "string" ? body.canvasAskKind : "ask";
    const workCanvasScene = asScene(body.workCanvasScene);
    const selectedElements = Array.isArray(body.selectedElements)
      ? body.selectedElements
      : [];

    const userText = [
      buildIleWorkCanvasCommandUserMessage({
        kind: canvasAskKind as IleWorkCanvasAskKind,
        prompt: thought,
        selectedElements,
        scene: workCanvasScene,
      }),
      ileWorkCanvasNeedsListing(canvasAskKind)
        ? ileWorkCanvasTurnContextMessage(workCanvasScene, { kind: canvasAskKind })
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const chat = getChat();
    const response = (await chat.complete(
      [systemMessage(`${TUTOR_CANVAS_VOICE}\nReply as JSON with a "text" field.`), userMessage(userText)],
      {
        model: ileWorkCanvasXaiModel(canvasAskKind),
        maxTokens: ileWorkCanvasXaiMaxTokens(canvasAskKind),
        temperature: 0.55,
        fetchTimeout: ileWorkCanvasXaiFetchTimeout(canvasAskKind),
        retries: 1,
        apiKey,
        baseURL,
        responseFormat: "json",
      },
    )) as XaiResponse<string | Record<string, unknown>>;

    if (!response.success || response.data == null) {
      return jsonError(500, response.error || "Canvas chat failed");
    }

    const heliosReply =
      typeof response.data === "string"
        ? response.data
        : JSON.stringify(response.data);
    const canvasReply = ileSessionChatCanvasReply(heliosReply);
    return NextResponse.json({
      message: canvasReply.message || heliosReply.trim(),
      canvasElements: canvasReply.canvasElements,
      raw: canvasReply.raw,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return jsonError(500, message);
  }
}

function ileWorkCanvasNeedsListing(kind: string): boolean {
  return !kind || kind === "ask" || kind === "draw";
}


