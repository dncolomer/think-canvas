"use client";

import {
  CommandMark,
  UNSYS_CANVAS_COMMAND_RAIL_CLASS,
  UNSYS_CANVAS_COMMAND_SIDEBAR_CLASS,
  UNSYS_CANVAS_COMMAND_SIDEBAR_MARK_CLASS,
  UNSYS_CANVAS_COMMAND_STRIPE_CLASS,
  UNSYS_CANVAS_COMMAND_STRIPE_MARK_CLASS,
} from "@/components/excalidraw-canvas/command-plate";
import {
  UNSYS_CANVAS_POINTER_LABEL,
  UNSYS_CANVAS_POINTER_TOOLTIP,
} from "@/lib/work-canvas/work-canvas-laser-gestures";

export function UnsysCanvasPointerButton({
  active,
  disabled,
  onToggle,
  plate = false,
  square = false,
  iconOnly = false,
}: {
  active: boolean;
  disabled?: boolean;
  onToggle: () => void;
  plate?: boolean;
  square?: boolean;
  iconOnly?: boolean;
}) {
  const markClass = iconOnly
    ? UNSYS_CANVAS_COMMAND_STRIPE_MARK_CLASS
    : plate
      ? UNSYS_CANVAS_COMMAND_SIDEBAR_MARK_CLASS
      : "h-3.5 w-3.5";
  const className = iconOnly
    ? `${UNSYS_CANVAS_COMMAND_STRIPE_CLASS} aria-pressed:bg-white aria-pressed:text-neutral-950`
    : plate
      ? `${UNSYS_CANVAS_COMMAND_SIDEBAR_CLASS} aria-pressed:bg-white aria-pressed:text-neutral-950`
      : square
        ? UNSYS_CANVAS_COMMAND_RAIL_CLASS
        : `${UNSYS_CANVAS_COMMAND_RAIL_CLASS} min-w-0 flex-1`;
  return (
    <button
      type="button"
      data-unsys-canvas-canvas-pointer
      data-unsys-canvas-command="pointer"
      aria-pressed={active ? "true" : "false"}
      aria-label={UNSYS_CANVAS_POINTER_LABEL}
      title={UNSYS_CANVAS_POINTER_TOOLTIP}
      disabled={disabled}
      onClick={onToggle}
      className={className}
    >
      <CommandMark id="pointer" label={UNSYS_CANVAS_POINTER_LABEL} className={markClass} />
      {iconOnly ? null : <span className="min-w-0 truncate">{UNSYS_CANVAS_POINTER_LABEL}</span>}
    </button>
  );
}
