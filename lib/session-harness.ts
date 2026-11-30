export function sessionHarnessHereLine(_model?: unknown): string {
  return "";
}

export function sessionHarnessExploreLine(_input?: unknown): {
  text: string;
  sameAsHere: boolean;
  toId: string | null;
} {
  return { text: "", sameAsHere: false, toId: null };
}
