"use client";

const COPY: Record<string, string> = {
  "whiteboard.submitBoard": "Done",
  "whiteboard.submitHint": "Finish this board",
  "whiteboard.alreadySubmitted": "Already submitted",
};

export function useI18n() {
  return {
    t: (key: string) => COPY[key] || key,
  };
}
