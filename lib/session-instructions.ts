export const SESSION_GUIDES = ["learn", "calibrate", "verification"] as const;

export type SessionGuideId = (typeof SESSION_GUIDES)[number];

export const SESSION_INSTRUCTIONS: Record<SessionGuideId, string> = {
  learn:
    "Write and draw on the board. Select marks, then run a command. Dictate places a Work note from speech. The pointer laser can Simplify, Concepts, or Subdivide.",
  calibrate:
    "Write and draw on the board. Select marks, then run a command.",
  verification:
    "Write and draw on the board. Select marks, then run a command. Dictate places a Work note from speech. The pointer laser can Simplify, Concepts, or Subdivide.",
};
