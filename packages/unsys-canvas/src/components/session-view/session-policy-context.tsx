"use client";

import type { CanvasBranchModel } from "@/lib/session-branch-model";
import type { CanvasPolicyInference } from "@/lib/session-policy-infer";
import type { MarkMode } from "@/lib/session-marks";

export function usePublishCanvasEvents(): (events: unknown[]) => void {
  return () => {};
}

export function useCanvasBranchSlot(): { status: "ready"; model: CanvasBranchModel } | null {
  return null;
}

export function useCanvasPolicyInferences(): readonly CanvasPolicyInference[] {
  return [];
}

export function useCanvasPolicySuggestion(): string | null {
  return null;
}

export function usePublishMarkDraft(): (
  draft: {
    mode: MarkMode;
    questions: readonly { id?: string | null; text?: string | null }[];
    listKey: string | null;
    selectionActive: boolean;
    selectedTexts: string[];
    speech: string;
  } | null,
) => void {
  return () => {};
}
