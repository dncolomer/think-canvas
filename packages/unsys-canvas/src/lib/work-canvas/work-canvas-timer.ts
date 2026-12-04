/**
 * Work-canvas countdown. Pure timer math. Resetting the scene stays in the scene module.
 */
/** Difficulty: Work-canvas countdown before the board resets. */
export const UNSYS_CANVAS_TIMER_SECONDS_MIN = 10 * 60;
export const UNSYS_CANVAS_TIMER_SECONDS_DEFAULT = 15 * 60;
export const UNSYS_CANVAS_TIMER_SECONDS_CEILING = 60 * 60;
export const UNSYS_CANVAS_TIMER_SECONDS_STEP = 60;

export function clampUnsysCanvasTimerSeconds(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n <= 0) return UNSYS_CANVAS_TIMER_SECONDS_DEFAULT;
  if (n < UNSYS_CANVAS_TIMER_SECONDS_MIN) return UNSYS_CANVAS_TIMER_SECONDS_MIN;
  if (n > UNSYS_CANVAS_TIMER_SECONDS_CEILING) return UNSYS_CANVAS_TIMER_SECONDS_CEILING;
  return n;
}

export function unsysCanvasTimerRemainingSeconds(input: {
  durationSeconds: unknown;
  startedAtMs: unknown;
  nowMs: unknown;
}): number {
  const duration = clampUnsysCanvasTimerSeconds(input.durationSeconds);
  const started = Number(input.startedAtMs);
  const now = Number(input.nowMs);
  if (!Number.isFinite(started) || !Number.isFinite(now)) return duration;
  const elapsed = Math.max(0, (now - started) / 1000);
  return Math.max(0, Math.ceil(duration - elapsed));
}

export function unsysCanvasTimerExpired(input: {
  durationSeconds: unknown;
  startedAtMs: unknown;
  nowMs: unknown;
}): boolean {
  return unsysCanvasTimerRemainingSeconds(input) <= 0;
}

export function formatUnsysCanvasTimer(remainingSeconds: unknown): string {
  const s = Math.max(0, Math.floor(Number(remainingSeconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

/** Overlay duration so timer reset is visible before the seed returns. */
export const UNSYS_CANVAS_TIMER_RESET_LOADING_MS = 700;
