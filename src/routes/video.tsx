import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Clapperboard, Download, Loader2, Play, Speech, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/vidora/brand-mark";
import {
  ChoiceGrid,
  ControlLabel,
  CreditCost,
  ModelSelect,
  OptionSelect,
  StudioTour,
} from "@/components/studio/creation-controls";
import { getCreationCost, VIDEO_MODELS } from "@/lib/creation-options";
import { STUDIO_VOICE_OPTIONS } from "@/lib/voice-options";
import { SAMPLE_MEDIA, useVidora } from "@/lib/vidora-store";

type DurationOpt = "4s" | "6s" | "10s";
type MotionLevel = "subtle" | "balanced" | "dynamic";
type VideoRatio = "16:9" | "9:16" | "1:1";
interface VideoSearch {
  prompt?: string;
  model?: string;
  ratio?: VideoRatio;
  duration?: DurationOpt;
  motion?: MotionLevel;
  talking?: boolean;
  voice?: string;
}

export const Route = createFileRoute("/video")({
  validateSearch: (search: Record<string, unknown>): VideoSearch => ({
    ...(typeof search["prompt"] === "string" ? { prompt: search["prompt"] } : {}),
    ...(typeof search["model"] === "string" ? { model: search["model"] } : {}),
    ...(typeof search["ratio"] === "string" && ["16:9", "9:16", "1:1"].includes(search["ratio"])
      ? { ratio: search["ratio"] as VideoRatio }
      : {}),
    ...(typeof search["duration"] === "string" && ["4s", "6s", "10s"].includes(search["duration"])
      ? { duration: search["duration"] as DurationOpt }
      : {}),
    ...(typeof search["motion"] === "string" &&
    ["subtle", "balanced", "dynamic"].includes(search["motion"])
      ? { motion: search["motion"] as MotionLevel }
      : {}),
    ...(typeof search["talking"] === "boolean" ? { talking: search["talking"] } : {}),
    ...(typeof search["voice"] === "string" ? { voice: search["voice"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Video Studio — Vidora" },
      {
        name: "description",
        content:
          "Create AI motion clips, animate stills, and configure talking delivery in Vidora.",
      },
      { property: "og:title", content: "Video Studio — Vidora" },
      {
        property: "og:description",
        content:
          "Create AI motion clips, animate stills, and configure talking delivery in Vidora.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VideoStudioPage,
});

function VideoStudioPage() {
  const search = Route.useSearch();
  const { assets, voices, addAsset, spendCreatorCoins } = useVidora();
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [prompt, setPrompt] = React.useState(search.prompt ?? "");
  const [model, setModel] = React.useState(
    VIDEO_MODELS.some((item) => item.id === search.model) ? search.model! : VIDEO_MODELS[0]!.id,
  );
  const [duration, setDuration] = React.useState<DurationOpt>(search.duration ?? "6s");
  const [ratio, setRatio] = React.useState<VideoRatio>(search.ratio ?? "16:9");
  const [talking, setTalking] = React.useState(search.talking ?? false);
  const [voiceId, setVoiceId] = React.useState(search.voice ?? voices[0]?.id ?? "v-clara");
  const [motion, setMotion] = React.useState<MotionLevel>(search.motion ?? "balanced");
  const [refName, setRefName] = React.useState<string | null>(null);
  const [refUrl, setRefUrl] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<number | null>(null);
  const [activeClip, setActiveClip] = React.useState<{
    url: string;
    title: string;
    meta: string;
  } | null>(() => {
    const first = assets.find((asset) => asset.type === "video");
    return first?.thumbnailUrl
      ? { url: first.thumbnailUrl, title: first.title, meta: first.meta }
      : null;
  });
  const recentVideos = assets.filter((asset) => asset.type === "video").slice(0, 4);
  const creditCost = getCreationCost("video", duration);
  const selectedModel = VIDEO_MODELS.find((item) => item.id === model) ?? VIDEO_MODELS[0]!;

  const handleRefFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setRefName(file.name);
    setRefUrl(URL.createObjectURL(file));
    event.target.value = "";
  };
  const handleGenerate = () => {
    const trimmed = prompt.trim();
    if (!trimmed && !refName) {
      toast.error("Describe a video scene or upload a reference image to animate.");
      return;
    }
    if (!spendCreatorCoins(creditCost)) {
      toast.error("Not enough Creator Coins. Top up from My Vidora.");
      return;
    }
    setProgress(12);
    const timer = window.setInterval(
      () =>
        setProgress((previous) => {
          if (previous === null) return null;
          if (previous >= 100) {
            window.clearInterval(timer);
            const chosen = talking ? SAMPLE_MEDIA.portrait : SAMPLE_MEDIA.cinema;
            const title = trimmed.slice(0, 42) || `Animated ${refName}`;
            const meta = `${duration} · ${ratio} · ${selectedModel.name}`;
            addAsset({
              id: `ast-vid-${Date.now().toString(36)}`,
              title,
              type: "video",
              createdAt: "Just now",
              meta,
              prompt: trimmed,
              thumbnailUrl: chosen,
              durationSec: parseInt(duration, 10),
              sizeLabel: "16.4 MB",
            });
            setActiveClip({ url: chosen, title, meta });
            setProgress(null);
            toast.success("Video preview ready (demo simulation)");
            return null;
          }
          return Math.min(100, previous + 22);
        }),
      320,
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-5 md:px-6 lg:py-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Video Studio</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Direct the scene, motion, duration, and delivery from one workspace.
        </p>
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
        <section className="space-y-3.5 rounded-xl border border-border bg-surface p-4 lg:space-y-2.5 lg:p-3.5">
          <div id="video-model">
            <span className="mb-1.5 block text-[11px] font-medium text-muted-foreground lg:mb-1">
              Model
            </span>
            <ModelSelect models={VIDEO_MODELS} value={model} onChange={setModel} compact />
          </div>
          <div id="video-prompt">
            <ControlLabel htmlFor="vid-prompt">Scene direction</ControlLabel>
            <textarea
              id="vid-prompt"
              rows={2}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe the scene, lighting, and camera movement…"
              className="mt-1.5 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm leading-5 text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-hidden lg:mt-1"
            />
          </div>
          <div>
            <ControlLabel>Reference frame (optional)</ControlLabel>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleRefFile}
              className="hidden"
            />
            {refName ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  {refUrl && (
                    <img src={refUrl} alt={refName} className="size-7 rounded object-cover" />
                  )}
                  <span className="truncate text-xs text-foreground">{refName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRefName(null);
                    setRefUrl(null);
                  }}
                  aria-label="Remove reference frame"
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong bg-background text-[11px] text-muted-foreground hover:border-primary/50 hover:text-foreground cursor-pointer"
              >
                <Upload className="size-3.5" />
                Add starting frame
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ChoiceGrid
              label="Duration"
              value={duration}
              onChange={setDuration}
              options={[
                { value: "4s", label: "4 sec" },
                { value: "6s", label: "6 sec" },
                { value: "10s", label: "10 sec" },
              ]}
            />
            <ChoiceGrid
              label="Dimensions"
              value={ratio}
              onChange={setRatio}
              options={[
                { value: "16:9", label: "16:9" },
                { value: "9:16", label: "9:16" },
                { value: "1:1", label: "1:1" },
              ]}
            />
          </div>
          <ChoiceGrid
            label="Motion"
            value={motion}
            onChange={setMotion}
            options={[
              { value: "subtle", label: "Subtle" },
              { value: "balanced", label: "Balanced" },
              { value: "dynamic", label: "Dynamic" },
            ]}
          />
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5 lg:py-2">
            <div className="flex items-center gap-2">
              <Speech className="size-3.5 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-foreground">Talking delivery</p>
                <p className="text-[10px] text-muted-foreground">
                  Synchronize speech with the selected voice
                </p>
              </div>
            </div>
            <Switch checked={talking} onCheckedChange={setTalking} />
          </div>
          {talking && (
            <OptionSelect
              label="Speech voice"
              ariaLabel="Video speech voice"
              value={voiceId}
              onChange={setVoiceId}
              options={[
                ...STUDIO_VOICE_OPTIONS,
                ...voices.filter(
                  (voice) => !STUDIO_VOICE_OPTIONS.some((option) => option.id === voice.id),
                ),
              ].map((voice) => ({
                value: voice.id,
                label: voice.name,
                detail: `${voice.accent} · ${voice.tone}`,
              }))}
            />
          )}
          <div className="flex items-center justify-between border-t border-border pt-3">
            <CreditCost cost={creditCost} />
            <span className="text-[10px] text-muted-foreground">Demo generation</span>
          </div>
          <Button
            id="video-generate"
            onClick={handleGenerate}
            disabled={progress !== null || (!prompt.trim() && !refName)}
            className="h-10 w-full rounded-lg"
          >
            {progress !== null ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Clapperboard className="size-4" />
            )}
            {progress !== null ? `Rendering ${progress}%` : "Generate video"}
          </Button>
        </section>

        <div className="min-w-0 space-y-4">
          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            {progress !== null ? (
              <div className="flex aspect-video flex-col items-center justify-center bg-background p-6 text-center">
                <Loader2 className="size-6 animate-spin text-primary-soft" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  Creating your motion clip
                </p>
                <div className="mt-3 h-1 w-48 overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full bg-primary transition-[width]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {selectedModel.name} · {duration} · {ratio}
                </p>
              </div>
            ) : activeClip ? (
              <>
                <div className="relative aspect-video w-full bg-background">
                  <img
                    src={activeClip.url}
                    alt={activeClip.title}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => toast("Simulated video playback")}
                    aria-label="Play video preview"
                    className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full border border-border-strong bg-background/85 text-foreground hover:bg-background cursor-pointer"
                  >
                    <Play className="ml-0.5 size-5" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {activeClip.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{activeClip.meta}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toast("Video download simulated")}
                  >
                    <Download className="size-3.5" />
                    Export
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                icon={Clapperboard}
                title="Your video appears here"
                description="Describe a scene or add a reference frame to begin."
                className="aspect-video rounded-none border-0 py-12"
              />
            )}
          </section>
          <section>
            <h2 className="text-xs font-medium text-foreground">Recent clips</h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {recentVideos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() =>
                    video.thumbnailUrl &&
                    setActiveClip({ url: video.thumbnailUrl, title: video.title, meta: video.meta })
                  }
                  className="overflow-hidden rounded-lg border border-border bg-surface text-left hover:border-border-strong cursor-pointer"
                >
                  {video.thumbnailUrl && (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                  )}
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-foreground">{video.title}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{video.meta}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      <StudioTour
        studio="video"
        steps={[
          {
            targetId: "video-model",
            title: "Choose a video model",
            body: "Pick the model family that fits your scene. The prompt and all core settings stay together.",
          },
          {
            targetId: "video-prompt",
            title: "Direct your scene",
            body: "Describe the action and camera movement, or add a still frame to animate.",
          },
          {
            targetId: "video-generate",
            title: "Review and generate",
            body: "Duration, dimensions, motion, speech, and coin cost are visible before you generate.",
          },
        ]}
      />
    </div>
  );
}
