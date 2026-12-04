export function assertOnAsk(onAsk: unknown): void {
  if (typeof onAsk !== "function") {
    throw new Error("UnsysCanvas requires an onAsk handler; the package does not call any LLM.");
  }
}
