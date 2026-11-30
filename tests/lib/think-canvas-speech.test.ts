import { describe, expect, it } from "vitest";
import { readRepo } from "../helpers/surface-source";

describe("think-canvas dictate microphone", () => {
  it("requests the microphone from the dictate click, then starts speech recognition", () => {
    const speech = readRepo("lib/think-canvas-speech.ts");
    expect(speech).toContain("getUserMedia");
    expect(speech).toContain("audio: true");
    expect(speech).toContain("openMicrophone()");
    expect(speech).toContain("startRecognition()");
    expect(speech.indexOf("openMicrophone()")).toBeLessThan(speech.indexOf("startRecognition()"));
    expect(speech).toContain("webkitSpeechRecognition");
    const app = readRepo("components/think-canvas-app.tsx");
    expect(app).toContain("useThinkCanvasSpeech");
    expect(app).toContain("onDictateActive={speech.onDictateActive}");
    expect(app).toContain("dictateListening={speech.listening}");
    expect(speech).toContain("setListening(false)");
    const button = readRepo("components/session-view/work-canvas-dictate-button.tsx");
    expect(button).toContain("onActiveChange?.(true)");
    expect(button).toContain("onActiveChange?.(false)");
  });
});
