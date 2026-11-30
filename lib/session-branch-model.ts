export type SessionBranchModel = {
  focusId?: string | null;
  branches?: readonly { id: string }[];
} | null;

export function openSessionBranchQuestions(
  _model?: SessionBranchModel | null,
): { id?: string | null; text?: string | null }[] {
  return [];
}

export function withoutSessionBranchNotes<T>(elements: readonly T[]): T[] {
  return [...elements];
}
