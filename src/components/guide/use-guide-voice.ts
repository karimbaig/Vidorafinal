import * as React from "react";
import { toast } from "sonner";

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export function useGuideVoice(onTranscript: (text: string) => void, open: boolean) {
  const [listening, setListening] = React.useState(false);
  const [speakingId, setSpeakingId] = React.useState<string | null>(null);
  const recognition = React.useRef<Recognition | null>(null);
  const stop = React.useCallback(() => {
    recognition.current?.abort();
    recognition.current = null;
    setListening(false);
    window.speechSynthesis?.cancel();
    setSpeakingId(null);
  }, []);
  React.useEffect(() => {
    if (!open) stop();
    return stop;
  }, [open, stop]);
  const startListening = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const voiceWindow = window as VoiceWindow;
    const Constructor = voiceWindow.SpeechRecognition ?? voiceWindow.webkitSpeechRecognition;
    if (!Constructor) {
      toast.error(
        "Voice input is unavailable in this browser. You can type or attach an audio file.",
      );
      return;
    }
    window.speechSynthesis?.cancel();
    setSpeakingId(null);
    const instance = new Constructor();
    instance.lang = "en-US";
    instance.continuous = false;
    instance.interimResults = false;
    instance.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ");
      if (text.trim()) onTranscript(text);
    };
    instance.onerror = (event) => {
      setListening(false);
      toast.error(
        event.error === "not-allowed"
          ? "Microphone access was denied. Check your browser permissions."
          : "Voice input stopped. Please try again or type your question.",
      );
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    try {
      instance.start();
      setListening(true);
      toast("Voice input uses your browser’s speech service.");
    } catch {
      setListening(false);
      toast.error("Unable to start the microphone.");
    }
  };
  const speak = (id: string, text: string) => {
    if (!("speechSynthesis" in window)) {
      toast.error("Narration is unavailable in this browser.");
      return;
    }
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    recognition.current?.abort();
    setListening(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ""));
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = (event) => {
      setSpeakingId(null);
      if (event.error !== "canceled" && event.error !== "interrupted")
        toast.error(
          "Your browser could not play narration. Try a browser with installed speech voices.",
        );
    };
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };
  return { listening, speakingId, startListening, speak };
}
