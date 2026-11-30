"use client";

import type { SessionBranchModel } from "@/lib/session-branch-model";
import type { SessionPolicyInference } from "@/lib/session-policy-infer";
import type { SessionMarkMode } from "@/lib/session-marks";

export function usePublishSessionProof(): (events: unknown[]) => void {
  return () => {};
}

export function useSessionBranchSlot(): { status: "ready"; model: SessionBranchModel } | null {
  return null;
}

export function useSessionPolicyInferences(): readonly SessionPolicyInference[] {
  return [];
}

export function useSessionPolicySuggestion(): string | null {
  return null;
}

export function usePublishSessionMarkDraft(): (
  draft: {
    mode: SessionMarkMode;
    questions: readonly { id?: string | null; text?: string | null }[];
    listKey: string | null;
    selectionActive: boolean;
    selectedTexts: string[];
    speech: string;
  } | null,
) => void {
  return () => {};
}
