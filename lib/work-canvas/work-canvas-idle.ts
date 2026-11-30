/** Idle no-op used where the product board used to collect canvas events. */
export type IleWorkCanvasPowEvent = {
  action?: string;
  metadata?: Record<string, unknown>;
};

export class IleWorkCanvasPowCollector {
  reset(_scene?: unknown) {}
  syncWithoutEmit(_scene?: unknown) {}
  observeScene(_scene?: unknown, _opts?: unknown): IleWorkCanvasPowEvent[] {
    return [];
  }
  markGestureBusy(_busy?: boolean) {}
  command(_id?: string, _meta?: unknown): IleWorkCanvasPowEvent[] {
    return [];
  }
  dictate(_meta?: unknown): IleWorkCanvasPowEvent[] {
    return [];
  }
}

export function ileWorkCanvasGestureBusy(_opts?: unknown): boolean {
  return false;
}

export function mapExcalidrawToolToIlePow(_tool?: string | null): string | null {
  return null;
}

export function isRetiredIleWorkToolName(_name?: string | null): boolean {
  return false;
}
