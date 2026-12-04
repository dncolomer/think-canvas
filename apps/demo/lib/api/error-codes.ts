/**
 * Shared API error codes for the demo chat route.
 * `code` is an honest string — not remapped through a closed product enum.
 */

export const KNOWN_ERROR_CODES = [
  "unauthorized",
  "forbidden",
  "not_found",
  "rate_limit_exceeded",
  "internal_error",
  "validation_error",
] as const;

export type KnownErrorCode = (typeof KNOWN_ERROR_CODES)[number];
export type ErrorCode = KnownErrorCode;

const KNOWN_ERROR_CODE_SET = new Set<string>(KNOWN_ERROR_CODES);

export interface SessionErrorDetails {
  expires_at?: string;
  remaining_ms?: number;
}

export type ApiErrorDetails = SessionErrorDetails & Record<string, unknown>;

export interface ApiError {
  code: ErrorCode;
  message: string;
  details?: ApiErrorDetails;
}

export function statusToErrorCode(status: number): ErrorCode {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limit_exceeded";
  if (status >= 500) return "internal_error";
  return "validation_error";
}

/** Closed set only. Unknown / empty → fallback. */
export function toErrorCode(value: unknown, fallback: ErrorCode = "internal_error"): ErrorCode {
  if (typeof value === "string" && KNOWN_ERROR_CODE_SET.has(value.trim())) {
    return value.trim() as ErrorCode;
  }
  return fallback;
}
