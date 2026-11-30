import { handleCanvasChat } from "@/lib/canvas-chat";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request): Promise<Response> {
  return handleCanvasChat(req);
}
