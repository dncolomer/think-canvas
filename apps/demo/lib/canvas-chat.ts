import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-error-envelope";
import { getChat, getPlatformChatConfig, resolveRequestChatApiKey } from "@/lib/ai/chat";
import { TUTOR_CANVAS_VOICE } from "@/lib/prompt-kernel/tutor-voice";
import {
  buildUnsysCanvasCommandUserMessage,
  parseUnsysCanvasAskReply,
  unsysCanvasTurnContextMessage,
  unsysCanvasXaiFetchTimeout,
  unsysCanvasXaiMaxTokens,
  unsysCanvasXaiNeedsBoardContext,
  type UnsysCanvasAskKind,
  type UnsysCanvasScene,
} from "unsys-canvas/core";
import { unsysCanvasXaiModel } from "@/lib/xai-models";
import { systemMessage, userMessage, type XaiResponse } from "@/lib/xai-client";

function asScene(value: unknown): UnsysCanvasScene | null {
  if (!value || typeof value !== "object") return null;
  return value as UnsysCanvasScene;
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
      buildUnsysCanvasCommandUserMessage({
        kind: canvasAskKind as UnsysCanvasAskKind,
        prompt: thought,
        selectedElements,
        scene: workCanvasScene,
      }),
      unsysCanvasXaiNeedsBoardContext(canvasAskKind)
        ? unsysCanvasTurnContextMessage(workCanvasScene, { kind: canvasAskKind })
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const chat = getChat();
    const response = (await chat.complete(
      [systemMessage(`${TUTOR_CANVAS_VOICE}\nReply as JSON with a "text" field.`), userMessage(userText)],
      {
        model: unsysCanvasXaiModel(canvasAskKind),
        maxTokens: unsysCanvasXaiMaxTokens(canvasAskKind),
        temperature: 0.55,
        fetchTimeout: unsysCanvasXaiFetchTimeout(canvasAskKind),
        retries: 1,
        apiKey,
        baseURL,
        responseFormat: "json",
      },
    )) as XaiResponse<string | Record<string, unknown>>;

    if (!response.success || response.data == null) {
      return jsonError(500, response.error || "Canvas chat failed");
    }

    const askReply =
      typeof response.data === "string"
        ? response.data
        : JSON.stringify(response.data);
    const canvasReply = parseUnsysCanvasAskReply(askReply);
    return NextResponse.json({
      message: canvasReply.message || askReply.trim(),
      canvasElements: canvasReply.canvasElements,
      raw: canvasReply.raw,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return jsonError(500, message);
  }
}




