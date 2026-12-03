import * as React from "react";
import { CheckCircle2, Loader2, Mic, Play, RotateCcw, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { playSimulatedVoice, stopSimulatedVoice, useVidora } from "@/lib/vidora-store";

type RecordStage = "ready" | "recording" | "preview" | "processing" | "success";

const WAVE_BARS = [24, 48, 32, 72, 56, 88, 42, 66, 94, 52, 76, 38, 84, 62, 46, 70, 34, 58, 40, 26];

export function RecordVoicePanel({
  onVoiceCreated,
}: {
  onVoiceCreated: (voiceId: string) => void;
}) {
  const { addVoice, addAsset } = useVidora();
  const [stage, setStage] = React.useState<RecordStage>("ready");
  const [elapsed, setElapsed] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [voiceName, setVoiceName] = React.useState("");
  const [createdId, setCreatedId] = React.useState<string | null>(null);
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (stage !== "recording") return;
    const secTimer = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    const waveTimer = window.setInterval(() => setTick((t) => t + 1), 180);
    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(waveTimer);
    };
  }, [stage]);

  React.useEffect(() => () => stopSimulatedVoice(), []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const startRecording = () => {
    setElapsed(0);
    setStage("recording");
  };

  const stopRecording = () => {
    setStage("preview");
  };

  const toggleListen = () => {
    if (playing) {
      stopSimulatedVoice();
      setPlaying(false);
    } else {
      setPlaying(true);
      playSimulatedVoice(
        "This is a preview of your recorded voice sample captured in Vidora Voice Studio.",
      );
      window.setTimeout(() => setPlaying(false), 3800);
    }
  };

  const handleCreate = () => {
    const trimmed = voiceName.trim() || `Recorded Voice ${new Date().toLocaleDateString()}`;
    stopSimulatedVoice();
    setPlaying(false);
    setStage("processing");

    window.setTimeout(() => {
      const id = `v-rec-${Date.now().toString(36)}`;
      addVoice({
        id,
        name: trimmed,
        language: "English",
        accent: "Personal",
        tone: "Natural Recording",
        source: "recorded",
        createdAt: "Just now",
        sampleText: "Recorded directly inside Vidora Voice Studio.",
      });
      addAsset({
        id: `ast-v-${Date.now().toString(36)}`,
        title: trimmed,
        type: "voice",
        createdAt: "Just now",
        meta: `${formatTime(Math.max(elapsed, 4))} · Recorded Voice`,
        durationSec: Math.max(elapsed, 4),
        sizeLabel: "0.9 MB",
      });
      setCreatedId(id);
      setStage("success");
      toast.success(`"${trimmed}" added to your Voice Library`);
    }, 1100);
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      {stage === "ready" && (
        <div className="mx-auto flex max-w-md flex-col items-center py-6 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-border-strong bg-elevated text-primary-soft">
            <Mic className="size-6" />
          </div>
          <h2 className="text-base font-semibold text-foreground">Record your voice</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Speak naturally for 15–30 seconds in a quiet space. You can listen back before saving.
          </p>
          <Button onClick={startRecording} className="mt-6 min-h-10 px-6">
            <Mic className="size-4" />
            Start Recording
          </Button>
        </div>
      )}

      {stage === "recording" && (
        <div className="mx-auto flex max-w-md flex-col items-center py-6 text-center">
          <div className="flex items-center gap-2 text-xs font-medium text-destructive">
            <span className="size-2 animate-pulse rounded-full bg-destructive" />
            <span>Recording</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-foreground">
            {formatTime(elapsed)}
          </p>

          <div
            aria-label="Live audio waveform"
            className="my-6 flex h-16 w-full items-center justify-center gap-1.5"
          >
            {WAVE_BARS.map((base, idx) => {
              const dynamic = ((base + ((tick * 17 + idx * 29) % 45)) % 88) + 12;
              return (
                <span
                  key={idx}
                  style={{ height: `${dynamic}%` }}
                  className="w-1 rounded-full bg-primary-soft transition-[height] duration-150"
                />
              );
            })}
          </div>

          <Button variant="destructive" onClick={stopRecording} className="min-h-10 px-6">
            <Square className="size-3.5" />
            Stop Recording
          </Button>
        </div>
      )}

      {stage === "preview" && (
        <div className="mx-auto max-w-md space-y-5 py-2">
          <div className="text-center">
            <h2 className="text-base font-semibold text-foreground">Review your recording</h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              Captured {formatTime(Math.max(elapsed, 4))} · Studio Mono
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3">
            <Button variant="secondary" size="sm" onClick={toggleListen}>
              {playing ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
              {playing ? "Stop" : "Listen"}
            </Button>
            <div className="flex flex-1 items-center justify-center gap-1">
              {WAVE_BARS.slice(0, 14).map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${Math.max(20, h * 0.4)}px` }}
                  className="w-1 rounded-full bg-border-strong"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              Record Again
            </button>
          </div>

          <div>
            <label htmlFor="rec-voice-name" className="block text-xs font-medium text-foreground">
              Voice name
            </label>
            <input
              id="rec-voice-name"
              type="text"
              value={voiceName}
              onChange={(e) => setVoiceName(e.target.value)}
              placeholder="e.g. Karim Narration"
              className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={startRecording}>
              Record Again
            </Button>
            <Button onClick={handleCreate}>Create Voice</Button>
          </div>
        </div>
      )}

      {stage === "processing" && (
        <div className="mx-auto flex max-w-sm flex-col items-center py-10 text-center">
          <Loader2 className="size-7 animate-spin text-primary-soft" />
          <h2 className="mt-4 text-sm font-semibold text-foreground">Processing voice profile</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Analyzing tone, clarity, and vocal cadence...
          </p>
        </div>
      )}

      {stage === "success" && (
        <div className="mx-auto flex max-w-sm flex-col items-center py-8 text-center">
          <CheckCircle2 className="size-8 text-success" />
          <h2 className="mt-3 text-base font-semibold text-foreground">Voice ready</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Your recorded voice is saved in your Voice Library (demo simulation).
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button
              onClick={() => {
                if (createdId) onVoiceCreated(createdId);
              }}
            >
              Use in Write
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setVoiceName("");
                setStage("ready");
              }}
            >
              Record Another
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
