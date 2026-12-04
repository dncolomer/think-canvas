export const UNSYS_CANVAS_THINKING_LINES = [
  "Thinking…",
  "Working through this…",
  "One moment…",
] as const;

export const UNSYS_CANVAS_THINKING_ROTATE_MS = 2200;

export function unsysCanvasThinkingLine(index: number): string {
  const lines = UNSYS_CANVAS_THINKING_LINES;
  const i = ((Math.floor(Number(index) || 0) % lines.length) + lines.length) % lines.length;
  return lines[i];
}
