import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useGuideVoice } from "@/components/guide/use-guide-voice";

afterEach(() => vi.unstubAllGlobals());
describe("Guide voice controls", () => {
  it("starts narration and cancels it when the Guide closes", () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal("speechSynthesis", { speak, cancel });
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        text: string;
        constructor(text: string) {
          this.text = text;
        }
      },
    );
    const { result, rerender } = renderHook(({ open }) => useGuideVoice(vi.fn(), open), {
      initialProps: { open: true },
    });
    act(() => result.current.speak("answer", "**Your plan** is Free."));
    expect(speak.mock.calls[0]?.[0].text).toBe("Your plan is Free.");
    expect(result.current.speakingId).toBe("answer");
    rerender({ open: false });
    expect(cancel).toHaveBeenCalled();
    expect(result.current.speakingId).toBeNull();
  });
  it("places a recognized voice question into the composer", () => {
    let latestOnResult: ((event: { results: { transcript: string }[][] }) => void) | null = null;
    class Recognition {
      onresult: ((event: { results: { transcript: string }[][] }) => void) | null = null;
      start() {
        latestOnResult = this.onresult;
      }
      abort() {}
      stop() {}
    }
    vi.stubGlobal("SpeechRecognition", Recognition);
    const onTranscript = vi.fn();
    const { result } = renderHook(() => useGuideVoice(onTranscript, true));
    act(() => result.current.startListening());
    expect(result.current.listening).toBe(true);
    act(() => latestOnResult?.({ results: [[{ transcript: "How do my credits work?" }]] }));
    expect(onTranscript).toHaveBeenCalledWith("How do my credits work?");
  });
});
