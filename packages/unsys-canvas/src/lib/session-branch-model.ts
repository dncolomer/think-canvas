export type CanvasBranchModel = {
  focusId?: string | null;
  branches?: readonly { id: string }[];
} | null;

export function openBranchQuestions(
  _model?: CanvasBranchModel | null,
): { id?: string | null; text?: string | null }[] {
  return [];
}

export function withoutBranchNotes<T>(elements: readonly T[]): T[] {
  return [...elements];
}
