import * as React from "react";
import { AlertCircle, CheckCircle2, FileAudio, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useVidora } from "@/lib/vidora-store";

type CloneStage = "idle" | "uploading" | "ready" | "processing" | "success" | "error";

export function CloneVoicePanel({ onVoiceCreated }: { onVoiceCreated: (voiceId: string) => void }) {
  const { addVoice, addAsset } = useVidora();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [stage, setStage] = React.useState<CloneStage>("idle");
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [voiceName, setVoiceName] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [createdId, setCreatedId] = React.useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setFileName(file.name);
    setStage("uploading");
    setUploadProgress(15);

    const timer = window.setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 100) {
          window.clearInterval(timer);
          setStage("ready");
          return 100;
        }
        return Math.min(100, p + 25);
      });
    }, 180);
    e.target.value = "";
  };

  const handleClone = () => {
    if (!fileName) {
      setErrorMsg("Upload a clean audio sample before cloning.");
      return;
    }
    if (!voiceName.trim()) {
      setErrorMsg("Enter a name for this voice.");
      return;
    }
    if (!consent) {
      setErrorMsg("Confirm you have permission to clone this voice.");
      return;
    }

    setErrorMsg(null);
    setStage("processing");

    window.setTimeout(() => {
      const id = `v-cln-${Date.now().toString(36)}`;
      const name = voiceName.trim();
      addVoice({
        id,
        name,
        language: "English",
        accent: "Cloned",
        tone: "Custom Profile",
        source: "cloned",
        createdAt: "Just now",
        sampleText: `Cloned from ${fileName} (frontend demo).`,
      });
      addAsset({
        id: `ast-c-${Date.now().toString(36)}`,
        title: name,
        type: "voice",
        createdAt: "Just now",
        meta: "Cloned Voice · Studio",
        sizeLabel: "1.4 MB",
      });
      setCreatedId(id);
      setStage("success");
      toast.success(`"${name}" cloned (demo simulation)`);
    }, 1200);
  };

  const reset = () => {
    setStage("idle");
    setFileName(null);
    setUploadProgress(0);
    setVoiceName("");
    setConsent(false);
    setErrorMsg(null);
  };

  if (stage === "processing") {
    return (
      <div className="flex flex-col items-center rounded-xl border border-border bg-surface px-6 py-12 text-center">
        <Loader2 className="size-7 animate-spin text-primary-soft" />
        <h2 className="mt-4 text-sm font-semibold text-foreground">Creating cloned voice</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Extracting vocal signature from {fileName}...
        </p>
      </div>
    );
  }

  if (stage === "success") {
    return (
      <div className="flex flex-col items-center rounded-xl border border-border bg-surface px-6 py-12 text-center">
        <CheckCircle2 className="size-8 text-success" />
        <h2 className="mt-3 text-base font-semibold text-foreground">Cloned voice created</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Available in your Voice Library for text-to-speech (frontend simulation).
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button onClick={() => createdId && onVoiceCreated(createdId)}>Use in Write</Button>
          <Button variant="outline" onClick={reset}>
            Clone Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-foreground">Clone from an audio sample</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Upload 30–60 seconds of clear speech without background music. Supported: MP3, WAV, M4A
          (max 25 MB).
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a"
        onChange={handleFileSelect}
        className="hidden"
      />

      {!fileName ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-background/70 px-4 py-8 text-center transition-colors hover:border-primary/60 hover:bg-background cursor-pointer"
        >
          <Upload className="mb-2.5 size-5 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">Choose audio file</p>
          <p className="mt-1 text-xs text-muted-foreground">MP3, WAV, or M4A up to 25 MB</p>
        </button>
      ) : (
        <div className="rounded-xl border border-border bg-background p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileAudio className="size-4 shrink-0 text-primary-soft" />
              <span className="truncate text-xs font-medium text-foreground">{fileName}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setFileName(null);
                setStage("idle");
              }}
              aria-label="Remove audio file"
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
          {stage === "uploading" && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
              <div
                className="h-full bg-primary transition-[width] duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      )}

      <div>
        <label htmlFor="clone-voice-name" className="block text-xs font-medium text-foreground">
          Voice name
        </label>
        <input
          id="clone-voice-name"
          type="text"
          value={voiceName}
          onChange={(e) => setVoiceName(e.target.value)}
          placeholder="e.g. Studio Host Voice"
          className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
        />
      </div>

      <label className="flex items-start gap-2.5 cursor-pointer">
        <Checkbox
          checked={consent}
          onCheckedChange={(v) => setConsent(v === true)}
          className="mt-0.5"
        />
        <span className="text-xs leading-relaxed text-muted-foreground">
          I confirm that I own this voice or have explicit permission from the speaker to create a
          cloned voice profile.
        </span>
      </label>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleClone} disabled={stage === "uploading"}>
          Create Cloned Voice
        </Button>
      </div>
    </div>
  );
}
