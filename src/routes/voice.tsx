import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AudioLines,
  AudioWaveform,
  Check,
  Copy,
  Download,
  Library,
  Loader2,
  Mic,
  Pause,
  PenLine,
  Play,
  Search,
  Square,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { EmptyState, SegmentedControl } from "@/components/vidora/brand-mark";
import {
  ControlLabel,
  CreditCost,
  ModelSelect,
  OptionSelect,
  StudioTour,
} from "@/components/studio/creation-controls";
import { RecordVoicePanel } from "@/components/voice/record-voice-panel";
import { CloneVoicePanel } from "@/components/voice/clone-voice-panel";
import { getCreationCost, VOICE_MODELS } from "@/lib/creation-options";
import { playSimulatedVoice, stopSimulatedVoice, useVidora } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";
import { STUDIO_VOICE_OPTIONS } from "@/lib/voice-options";

import { VoiceAvatar } from "@/components/voice/voice-avatar";

type VoiceTab = "write" | "record" | "clone" | "library";
interface VoiceSearch {
  prompt?: string;
  model?: string;
  voice?: string;
  language?: string;
}
const LANGUAGES = ["English", "Spanish", "French", "German", "Japanese", "Arabic"];
const WAVE = [26, 44, 64, 38, 78, 52, 90, 60, 34, 70, 46, 84, 56, 30, 66, 42, 74, 48, 86, 36];
const SAMPLE_SCRIPT =
  "Every great story deserves to be heard. Welcome to Vidora, where your ideas find their voice.";

export const Route = createFileRoute("/voice")({
  validateSearch: (search: Record<string, unknown>): VoiceSearch => ({
    ...(typeof search["prompt"] === "string" ? { prompt: search["prompt"] } : {}),
    ...(typeof search["model"] === "string" ? { model: search["model"] } : {}),
    ...(typeof search["voice"] === "string" ? { voice: search["voice"] } : {}),
    ...(typeof search["language"] === "string" && LANGUAGES.includes(search["language"])
      ? { language: search["language"] }
      : {}),
  }),
  head: () => ({
    meta: [
      { title: "Voice Studio — Vidora" },
      {
        name: "description",
        content: "Turn your script into natural speech with Vidora Voice Studio.",
      },
      { property: "og:title", content: "Voice Studio — Vidora" },
      {
        property: "og:description",
        content: "Turn your script into natural speech with Vidora Voice Studio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VoiceStudioPage,
});

function VoiceWaveform({
  active = false,
  compact = false,
}: {
  active?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn("flex items-center justify-center gap-1", compact ? "h-8" : "h-16")}
      aria-hidden="true"
    >
      {WAVE.slice(0, compact ? 14 : 20).map((height, index) => (
        <span
          key={index}
          className={cn(
            "w-1 rounded-full bg-primary-soft transition-opacity",
            active ? "motion-wave" : "opacity-45",
          )}
          style={{ height: `${height}%`, animationDelay: `${index * 65}ms` }}
        />
      ))}
    </div>
  );
}

function VoiceStudioPage() {
  const search = Route.useSearch();
  const { voices, assets, addAsset, deleteVoice, spendCreatorCoins } = useVidora();
  const [tab, setTab] = React.useState<VoiceTab>("write");
  const [script, setScript] = React.useState(search.prompt ?? "");
  const [selectedVoiceId, setSelectedVoiceId] = React.useState(
    search.voice ?? voices[0]?.id ?? "v-clara",
  );
  const [language, setLanguage] = React.useState(search.language ?? "English");
  const [model, setModel] = React.useState(
    VOICE_MODELS.some((item) => item.id === search.model) ? search.model! : VOICE_MODELS[0]!.id,
  );
  const [speed, setSpeed] = React.useState([1.0]);
  const [stability, setStability] = React.useState([65]);
  const [generating, setGenerating] = React.useState(false);
  const [playingId, setPlayingId] = React.useState<string | null>(null);
  const [librarySearch, setLibrarySearch] = React.useState("");
  const [librarySort, setLibrarySort] = React.useState<"recent" | "name">("recent");
  const availableVoices = [
    ...STUDIO_VOICE_OPTIONS,
    ...voices.filter((voice) => !STUDIO_VOICE_OPTIONS.some((option) => option.id === voice.id)),
  ];
  const selectedVoice =
    availableVoices.find((voice) => voice.id === selectedVoiceId) ?? availableVoices[0];
  const selectedModel = VOICE_MODELS.find((item) => item.id === model) ?? VOICE_MODELS[0]!;
  const recentAudio = assets
    .filter((asset) => asset.type === "audio" || asset.type === "voice")
    .slice(0, 5);

  React.useEffect(() => () => stopSimulatedVoice(), []);
  const togglePlay = (id: string, text: string) => {
    if (playingId === id) {
      stopSimulatedVoice();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    playSimulatedVoice(text, speed[0] ?? 1);
    window.setTimeout(() => setPlayingId((current) => (current === id ? null : current)), 5000);
  };
  const handleGenerate = () => {
    const trimmed = script.trim();
    if (!trimmed) {
      toast.error("Write what you want the voice to say first.");
      return;
    }
    if (!spendCreatorCoins(getCreationCost("voice"))) {
      toast.error("Not enough Creator Coins. Top up from My Vidora.");
      return;
    }
    setGenerating(true);
    window.setTimeout(() => {
      const estimatedSeconds = Math.max(4, Math.round(trimmed.split(/\s+/).length * 0.45));
      addAsset({
        id: `ast-aud-${Date.now().toString(36)}`,
        title: `${trimmed.slice(0, 32)}${trimmed.length > 32 ? "…" : ""} — ${selectedVoice?.name ?? "Clara"}`,
        type: "audio",
        createdAt: "Just now",
        meta: `0:${String(estimatedSeconds).padStart(2, "0")} · ${selectedModel.name} · ${language}`,
        prompt: trimmed,
        durationSec: estimatedSeconds,
        sizeLabel: "0.8 MB",
      });
      setGenerating(false);
      toast.success("Your voiceover is ready to play");
    }, 1200);
  };
  const filteredVoices = React.useMemo(() => {
    const list = voices.filter((voice) =>
      `${voice.name} ${voice.language} ${voice.tone}`
        .toLowerCase()
        .includes(librarySearch.trim().toLowerCase()),
    );
    return librarySort === "name" ? [...list].sort((a, b) => a.name.localeCompare(b.name)) : list;
  }, [voices, librarySearch, librarySort]);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-5 md:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Voice Studio</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Write, choose a voice, and generate. Every control is in one place.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface p-1 sm:grid-cols-4">
          {(
            [
              { value: "write", label: "Create", icon: PenLine },
              { value: "record", label: "Record", icon: Mic },
              { value: "clone", label: "Clone", icon: Copy },
              { value: "library", label: "My voices", icon: Library },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTab(item.value)}
                className={cn(
                  "flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium cursor-pointer",
                  tab === item.value
                    ? "bg-elevated text-foreground"
                    : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" strokeWidth={1.7} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0">
          {tab === "write" && (
            <section className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div id="voice-model">
                  <ModelSelect models={VOICE_MODELS} value={model} onChange={setModel} />
                </div>
                <OptionSelect
                  label="Voice"
                  ariaLabel="Choose narration voice"
                  value={selectedVoiceId}
                  onChange={setSelectedVoiceId}
                  options={availableVoices.map((voice) => ({
                    value: voice.id,
                    label: voice.name,
                    detail: `${voice.accent} · ${voice.tone}`,
                  }))}
                />
                <OptionSelect
                  label="Language"
                  ariaLabel="Choose narration language"
                  value={language}
                  onChange={setLanguage}
                  options={LANGUAGES.map((item) => ({ value: item, label: item }))}
                />
              </div>
              <div className="relative" id="voice-script">
                <textarea
                  aria-label="Voiceover script"
                  rows={7}
                  maxLength={5000}
                  value={script}
                  onChange={(event) => setScript(event.target.value)}
                  placeholder="Type or paste what you want to say…"
                  className="min-h-48 w-full resize-none bg-transparent p-4 text-[15px] leading-7 text-foreground placeholder:text-muted-foreground focus:outline-hidden sm:min-h-52 sm:p-5"
                />
                {!script && (
                  <button
                    type="button"
                    onClick={() => setScript(SAMPLE_SCRIPT)}
                    className="absolute bottom-4 left-4 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground cursor-pointer sm:left-5"
                  >
                    Try a sample script
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
                <span>
                  {script.trim()
                    ? `${script.trim().split(/\s+/).length} words`
                    : "Up to 5,000 characters"}
                </span>
                <span>{script.length} / 5000</span>
              </div>
              <div className="grid gap-5 border-t border-border bg-background/40 px-4 py-4 sm:grid-cols-2 sm:px-5">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <ControlLabel>Speaking speed</ControlLabel>
                    <span className="text-muted-foreground">{(speed[0] ?? 1).toFixed(2)}×</span>
                  </div>
                  <Slider
                    value={speed}
                    onValueChange={setSpeed}
                    min={0.7}
                    max={1.4}
                    step={0.05}
                    className="mt-3"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <ControlLabel>Voice stability</ControlLabel>
                    <span className="text-muted-foreground">{stability[0] ?? 65}%</span>
                  </div>
                  <Slider
                    value={stability}
                    onValueChange={setStability}
                    min={0}
                    max={100}
                    step={5}
                    className="mt-3"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border p-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <CreditCost cost={getCreationCost("voice")} />
                  <span className="hidden text-[11px] text-muted-foreground sm:inline">
                    Demo generation
                  </span>
                </div>
                <Button
                  id="voice-generate"
                  onClick={handleGenerate}
                  disabled={generating || !script.trim()}
                  className="h-10 rounded-lg px-5"
                >
                  {generating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <AudioWaveform className="size-4" />
                  )}
                  {generating ? "Generating…" : "Generate voice"}
                </Button>
              </div>
            </section>
          )}
          {tab === "record" && (
            <RecordVoicePanel
              onVoiceCreated={(id) => {
                setSelectedVoiceId(id);
                setTab("write");
              }}
            />
          )}
          {tab === "clone" && (
            <CloneVoicePanel
              onVoiceCreated={(id) => {
                setSelectedVoiceId(id);
                setTab("write");
              }}
            />
          )}
          {tab === "library" && (
            <div className="space-y-4">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <input
                    type="search"
                    value={librarySearch}
                    onChange={(event) => setLibrarySearch(event.target.value)}
                    placeholder="Search your voices…"
                    className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-hidden"
                  />
                </div>
                <SegmentedControl<"recent" | "name">
                  value={librarySort}
                  onChange={setLibrarySort}
                  options={[
                    { value: "recent", label: "Recent" },
                    { value: "name", label: "A–Z" },
                  ]}
                />
              </div>
              {filteredVoices.length === 0 ? (
                <EmptyState
                  icon={Library}
                  title="No matching voices"
                  description="Try a different search, or record a new voice profile."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredVoices.map((voice) => (
                    <div
                      key={voice.id}
                      className={cn(
                        "rounded-xl border bg-surface p-4",
                        voice.id === selectedVoiceId ? "border-primary/40" : "border-border",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <VoiceAvatar id={voice.id} name={voice.name} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {voice.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {voice.language} · {voice.tone}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => togglePlay(voice.id, voice.sampleText)}
                          aria-label={`Play ${voice.name}`}
                          className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          {playingId === voice.id ? (
                            <Square className="size-3.5" />
                          ) : (
                            <Play className="ml-0.5 size-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                        <span className="rounded-full bg-elevated px-2 py-1 text-[10px] capitalize text-muted-foreground">
                          {voice.source}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant={voice.id === selectedVoiceId ? "secondary" : "ghost"}
                            onClick={() => {
                              setSelectedVoiceId(voice.id);
                              setTab("write");
                            }}
                          >
                            {voice.id === selectedVoiceId && <Check className="size-3.5" />}Use
                            voice
                          </Button>
                          {voice.source !== "studio" && (
                            <button
                              type="button"
                              onClick={() => {
                                deleteVoice(voice.id);
                                toast("Voice removed");
                              }}
                              aria-label={`Delete ${voice.name}`}
                              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-destructive cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <aside className="space-y-4 xl:sticky xl:top-[72px]">
          <section className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center gap-3">
              <VoiceAvatar
                id={selectedVoice?.id ?? "v-clara"}
                name={selectedVoice?.name ?? "Clara"}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {selectedVoice?.name ?? "Clara"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {selectedVoice?.accent ?? "Studio"} · {selectedVoice?.tone ?? "Natural"}
                </p>
              </div>
              <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] text-primary-soft">
                Ready
              </span>
            </div>
            <div className="mt-3 rounded-lg border border-border bg-background px-3 py-2">
              <VoiceWaveform active={playingId === selectedVoice?.id || generating} compact />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={() =>
                selectedVoice &&
                togglePlay(
                  selectedVoice.id,
                  "sampleText" in selectedVoice && typeof selectedVoice.sampleText === "string"
                    ? selectedVoice.sampleText
                    : SAMPLE_SCRIPT,
                )
              }
            >
              {playingId === selectedVoice?.id ? (
                <Pause className="size-3.5" />
              ) : (
                <Play className="size-3.5" />
              )}
              {playingId === selectedVoice?.id ? "Stop preview" : "Play voice sample"}
            </Button>
          </section>
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-xs font-medium text-foreground">Recent creations</h2>
              <span className="text-[11px] text-muted-foreground">{recentAudio.length}</span>
            </div>
            {recentAudio.length === 0 ? (
              <EmptyState
                icon={AudioLines}
                title="Nothing generated yet"
                description="Your first voiceover will appear here."
                className="py-8"
              />
            ) : (
              <div className="space-y-2">
                {recentAudio.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
                  >
                    <button
                      type="button"
                      onClick={() => togglePlay(item.id, item.prompt ?? item.title)}
                      aria-label={`Play ${item.title}`}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-soft cursor-pointer"
                    >
                      {playingId === item.id ? (
                        <Square className="size-3" />
                      ) : (
                        <Play className="ml-0.5 size-3" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
                      <p className="truncate text-[10px] text-muted-foreground">{item.meta}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toast("Audio download simulated")}
                      aria-label={`Download ${item.title}`}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Download className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
      <StudioTour
        studio="voice"
        steps={[
          {
            targetId: "voice-model",
            title: "Choose your sound",
            body: "Pick a voice model, narrator, and language. These are the only choices you need to begin.",
          },
          {
            targetId: "voice-script",
            title: "Add your script",
            body: "Type or paste the words you want spoken. You can adjust speed and stability below.",
          },
          {
            targetId: "voice-generate",
            title: "Generate your voiceover",
            body: "Check the coin cost, then generate. Your result appears in Recent creations.",
          },
        ]}
      />
    </div>
  );
}
