import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUp,
  AudioLines,
  Check,
  ChevronDown,
  Clapperboard,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mic,
  MicOff,
  Orbit,
  Plus,
  X,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import {
  CreditCost,
  ModelSelect,
  OptionSelect,
  type SelectOption,
} from "@/components/studio/creation-controls";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  defaultModelForMode,
  getCreationCost,
  modelsForMode,
  type CreationOptions,
} from "@/lib/creation-options";
import type { CreationMode, MessageAttachment } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

export const CREATION_MODES: Array<{
  id: CreationMode;
  label: string;
  description: string;
  placeholder: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "assistant",
    label: "Assistant",
    description: "Write, brainstorm, plan scripts and creative workflows",
    placeholder: "Ask Vidora anything or describe what you want to create...",
    icon: Orbit,
  },
  {
    id: "image",
    label: "Image",
    description: "Generate editorial visuals and studio photography",
    placeholder: "Describe an image, lighting, composition, or mood...",
    icon: ImageIcon,
  },
  {
    id: "video",
    label: "Video",
    description: "Create motion clips or animate a reference frame",
    placeholder: "Describe a video scene, camera move, or upload a frame...",
    icon: Clapperboard,
  },
  {
    id: "voice",
    label: "Voice",
    description: "Generate natural narration or open Voice Studio",
    placeholder: "Write what you want voiced...",
    icon: AudioLines,
  },
];

export interface ComposerSubmitPayload {
  text: string;
  mode: CreationMode;
  attachments: MessageAttachment[];
  options: CreationOptions;
}

type ComposerRatio = "1:1" | "16:9" | "4:5" | "9:16";
type ComposerDuration = "4s" | "6s" | "10s";
type ComposerStyle = "editorial" | "studio" | "cinematic";
type ComposerMotion = "subtle" | "balanced" | "dynamic";

const RATIOS: Array<SelectOption<ComposerRatio>> = ["1:1", "16:9", "4:5", "9:16"].map((value) => ({
  value: value as ComposerRatio,
  label: value,
}));
const DURATIONS: Array<SelectOption<ComposerDuration>> = ["4s", "6s", "10s"].map((value) => ({
  value: value as ComposerDuration,
  label: value,
}));
const IMAGE_STYLES: Array<SelectOption<ComposerStyle>> = ["editorial", "studio", "cinematic"].map(
  (value) => ({ value: value as ComposerStyle, label: value[0]!.toUpperCase() + value.slice(1) }),
);
const MOTIONS: Array<SelectOption<ComposerMotion>> = ["subtle", "balanced", "dynamic"].map(
  (value) => ({ value: value as ComposerMotion, label: value[0]!.toUpperCase() + value.slice(1) }),
);
const LANGUAGES = ["English", "Spanish", "French", "German", "Japanese", "Arabic"].map((value) => ({
  value,
  label: value,
}));
const VOICES = [
  { value: "v-clara", label: "Clara" },
  { value: "v-alex", label: "Alex" },
  { value: "v-sam", label: "Sam" },
  { value: "v-noor", label: "Noor" },
];

export function PromptComposer({
  mode,
  onModeChange,
  onSubmit,
  isGenerating = false,
  autoFocusKey,
}: {
  mode: CreationMode;
  onModeChange: (mode: CreationMode) => void;
  onSubmit: (payload: ComposerSubmitPayload) => void;
  isGenerating?: boolean;
  autoFocusKey?: string;
}) {
  const isMobile = useIsMobile();
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [text, setText] = React.useState("");
  const [attachments, setAttachments] = React.useState<MessageAttachment[]>([]);
  const [modeOpen, setModeOpen] = React.useState(false);
  const [attachmentOpen, setAttachmentOpen] = React.useState(false);
  const [linkEntry, setLinkEntry] = React.useState(false);
  const [linkUrl, setLinkUrl] = React.useState("");
  const [dictating, setDictating] = React.useState(false);
  const [aspectRatio, setAspectRatio] = React.useState<ComposerRatio>("16:9");
  const [duration, setDuration] = React.useState<ComposerDuration>("6s");
  const [talking, setTalking] = React.useState(false);
  const [model, setModel] = React.useState("nano-banana-2");
  const [voiceId, setVoiceId] = React.useState("v-clara");
  const [language, setLanguage] = React.useState("English");
  const [style, setStyle] = React.useState<ComposerStyle>("editorial");
  const [motion, setMotion] = React.useState<ComposerMotion>("balanced");

  const activeMode = CREATION_MODES.find((item) => item.id === mode) ?? CREATION_MODES[0]!;
  const ActiveIcon = activeMode.icon;
  const creativeMode = mode === "assistant" ? null : mode;
  const modelName = creativeMode
    ? modelsForMode(creativeMode).find((item) => item.id === model)?.name
    : undefined;
  const cost = creativeMode ? getCreationCost(creativeMode, duration) : 0;

  React.useEffect(() => {
    textareaRef.current?.focus();
  }, [autoFocusKey]);
  React.useEffect(() => {
    if (creativeMode) setModel(defaultModelForMode(creativeMode));
  }, [creativeMode]);

  const handleResize = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    const next: MessageAttachment[] = files.map((file) => {
      const isImage = file.type.startsWith("image/");
      return {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        kind: isImage ? "image" : "file",
        ...(isImage ? { previewUrl: URL.createObjectURL(file) } : {}),
      };
    });
    setAttachments((previous) => [...previous, ...next]);
    event.target.value = "";
  };

  const openFileDialog = (accept: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
    }
    setAttachmentOpen(false);
  };

  const addLink = () => {
    const value = linkUrl.trim();
    if (!value) return;
    const href = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    setAttachments((previous) => [
      ...previous,
      { id: `link-${Date.now()}`, name: href, kind: "file" },
    ]);
    setLinkUrl("");
    setLinkEntry(false);
    setAttachmentOpen(false);
  };

  const toggleDictation = () => {
    if (dictating) {
      setDictating(false);
      return;
    }
    setDictating(true);
    window.setTimeout(() => {
      setText((previous) =>
        previous
          ? `${previous} Create a warm studio narration with clear pacing.`
          : "Create a warm studio narration with clear pacing.",
      );
      setDictating(false);
      textareaRef.current?.focus();
    }, 1200);
  };

  const submit = () => {
    const trimmed = text.trim();
    if ((!trimmed && attachments.length === 0) || isGenerating) return;
    onSubmit({
      text: trimmed || `Attached ${attachments.map((attachment) => attachment.name).join(", ")}`,
      mode,
      attachments,
      options: {
        aspectRatio,
        duration,
        talking,
        model,
        voiceId,
        language,
        style,
        motion,
        quality: "2K",
      },
    });
    setText("");
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.focus();
    }
  };

  const canSend = (text.trim().length > 0 || attachments.length > 0) && !isGenerating;
  const promptSearch = text.trim() ? { prompt: text.trim() } : {};

  const modeList = (
    <div className="space-y-1">
      {CREATION_MODES.map((item) => {
        const Icon = item.icon;
        const selected = item.id === mode;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onModeChange(item.id);
              setModeOpen(false);
              textareaRef.current?.focus();
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer",
              selected ? "bg-elevated text-foreground" : "text-foreground hover:bg-elevated/60",
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                selected ? "text-primary-soft" : "text-muted-foreground",
              )}
            />
            <span className="min-w-0 flex-1 text-sm font-medium">{item.label}</span>
            {selected && <Check className="size-4 shrink-0 text-primary-soft" />}
          </button>
        );
      })}
    </div>
  );

  const studioLink =
    creativeMode === "image" ? (
      <Link
        to="/image"
        search={{
          ...promptSearch,
          model,
          ratio: aspectRatio === "9:16" ? "16:9" : aspectRatio,
          style,
        }}
        className="text-[11px] font-medium text-primary-soft hover:text-foreground"
      >
        Open Studio
      </Link>
    ) : creativeMode === "video" ? (
      <Link
        to="/video"
        search={{
          ...promptSearch,
          model,
          ratio: aspectRatio === "4:5" ? "16:9" : aspectRatio,
          duration,
          motion,
          talking,
          voice: voiceId,
        }}
        className="text-[11px] font-medium text-primary-soft hover:text-foreground"
      >
        Open Studio
      </Link>
    ) : creativeMode === "voice" ? (
      <Link
        to="/voice"
        search={{ ...promptSearch, model, voice: voiceId, language }}
        className="text-[11px] font-medium text-primary-soft hover:text-foreground"
      >
        Open Studio
      </Link>
    ) : null;

  return (
    <div className="w-full rounded-[20px] border border-border bg-surface transition-[border-color,box-shadow] focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
      {creativeMode && (
        <div className="border-b border-border px-3 py-2.5">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
            <ModelSelect
              models={modelsForMode(creativeMode)}
              value={model}
              onChange={setModel}
              compact
            />
            {creativeMode === "image" && (
              <>
                <OptionSelect
                  value={aspectRatio}
                  options={RATIOS}
                  onChange={setAspectRatio}
                  ariaLabel="Image aspect ratio"
                  compact
                />
                <OptionSelect
                  value={style}
                  options={IMAGE_STYLES}
                  onChange={setStyle}
                  ariaLabel="Image style"
                  compact
                />
              </>
            )}
            {creativeMode === "video" && (
              <>
                <OptionSelect
                  value={duration}
                  options={DURATIONS}
                  onChange={setDuration}
                  ariaLabel="Video duration"
                  compact
                />
                <OptionSelect
                  value={aspectRatio}
                  options={RATIOS}
                  onChange={setAspectRatio}
                  ariaLabel="Video dimensions"
                  compact
                />
                <OptionSelect
                  value={motion}
                  options={MOTIONS}
                  onChange={setMotion}
                  ariaLabel="Video motion"
                  compact
                />
              </>
            )}
            {creativeMode === "voice" && (
              <>
                <OptionSelect
                  value={voiceId}
                  options={VOICES}
                  onChange={setVoiceId}
                  ariaLabel="Narration voice"
                  compact
                />
                <OptionSelect
                  value={language}
                  options={LANGUAGES}
                  onChange={setLanguage}
                  ariaLabel="Narration language"
                  compact
                />
              </>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <CreditCost cost={cost} compact />
            <span className="hidden min-w-0 flex-1 truncate text-[10px] text-muted-foreground sm:block">
              Using {modelName}
            </span>
            {studioLink}
          </div>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 px-3.5 pt-3">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex max-w-full items-center gap-2 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs"
            >
              {attachment.previewUrl ? (
                <img
                  src={attachment.previewUrl}
                  alt={attachment.name}
                  className="size-6 rounded object-cover"
                />
              ) : attachment.name.startsWith("http") ? (
                <Link2 className="size-3.5 text-muted-foreground" />
              ) : (
                <FileText className="size-3.5 text-muted-foreground" />
              )}
              <span className="max-w-[180px] truncate text-foreground">{attachment.name}</span>
              <button
                type="button"
                onClick={() =>
                  setAttachments((previous) => previous.filter((item) => item.id !== attachment.id))
                }
                aria-label={`Remove ${attachment.name}`}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="px-3.5 pb-1 pt-3">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            handleResize(event.target);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder={activeMode.placeholder}
          aria-label="Prompt input"
          className="max-h-44 min-h-[44px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-hidden"
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.txt,.md,.mp3,.wav"
            onChange={handleFileChange}
            className="hidden"
          />
          <Popover
            open={attachmentOpen}
            onOpenChange={(open) => {
              setAttachmentOpen(open);
              if (!open) setLinkEntry(false);
            }}
          >
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Add an attachment"
                className="flex size-8 items-center justify-center rounded-full border border-border bg-elevated text-foreground transition-colors hover:border-primary/40 hover:bg-accent cursor-pointer"
              >
                <Plus className="size-4" strokeWidth={1.8} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="start"
              sideOffset={8}
              avoidCollisions={false}
              className="w-44 rounded-xl border-border bg-popover p-1 shadow-xl"
            >
              {linkEntry ? (
                <div className="p-1.5">
                  <label
                    htmlFor="composer-link"
                    className="text-[11px] font-medium text-foreground"
                  >
                    Add a link
                  </label>
                  <input
                    id="composer-link"
                    autoFocus
                    type="url"
                    value={linkUrl}
                    onChange={(event) => setLinkUrl(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addLink();
                      }
                    }}
                    placeholder="https://"
                    className="mt-2 h-8 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={addLink}
                    disabled={!linkUrl.trim()}
                    className="mt-2 h-8 w-full rounded-md bg-primary text-xs font-medium text-primary-foreground disabled:opacity-50 cursor-pointer"
                  >
                    Add link
                  </button>
                </div>
              ) : (
                <>
                  {[
                    { label: "Image", accept: "image/*", icon: FileImage },
                    { label: "Video", accept: "video/*,.mov,.mkv", icon: FileVideo },
                    { label: "Audio", accept: "audio/*,.mp3,.wav", icon: FileAudio },
                    { label: "Doc", accept: ".pdf,.txt,.md,.doc,.docx", icon: FileText },
                  ].map((option) => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => openFileDialog(option.accept)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-elevated cursor-pointer"
                      >
                        <Icon
                          className="size-3.5 shrink-0 text-muted-foreground"
                          strokeWidth={1.7}
                        />
                        {option.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setLinkEntry(true)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-elevated cursor-pointer"
                  >
                    <Link2 className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.7} />
                    Link
                  </button>
                </>
              )}
            </PopoverContent>
          </Popover>

          {isMobile ? (
            <>
              <button
                type="button"
                onClick={() => setModeOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-foreground cursor-pointer"
              >
                <ActiveIcon className="size-3.5 text-primary-soft" />
                <span>{activeMode.label}</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform",
                    modeOpen && "rotate-180",
                  )}
                />
              </button>
              <Drawer open={modeOpen} onOpenChange={setModeOpen}>
                <DrawerContent className="border-border bg-surface px-4 pb-6">
                  <DrawerHeader className="px-0 text-left">
                    <DrawerTitle className="text-sm font-semibold">Create with</DrawerTitle>
                  </DrawerHeader>
                  {modeList}
                </DrawerContent>
              </Drawer>
            </>
          ) : (
            <Popover open={modeOpen} onOpenChange={setModeOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-elevated cursor-pointer"
                >
                  <ActiveIcon className="size-3.5 text-primary-soft" />
                  <span>{activeMode.label}</span>
                  <ChevronDown
                    className={cn(
                      "size-3.5 text-muted-foreground transition-transform",
                      modeOpen && "rotate-180",
                    )}
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent
                side="top"
                align="start"
                sideOffset={10}
                className="w-52 rounded-xl border-border bg-popover p-1.5 shadow-xl"
              >
                <p className="px-2.5 pb-1.5 pt-2 text-[11px] font-medium text-muted-foreground">
                  Create with
                </p>
                {modeList}
              </PopoverContent>
            </Popover>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleDictation}
            aria-label={dictating ? "Stop voice input" : "Voice input"}
            className={cn(
              "flex size-9 items-center justify-center rounded-full border transition-all cursor-pointer",
              dictating
                ? "border-primary bg-primary text-primary-foreground ring-4 ring-primary/15"
                : "border-primary/30 bg-primary/10 text-primary-soft hover:border-primary/60 hover:bg-primary/15",
            )}
          >
            {dictating ? (
              <MicOff className="size-4" />
            ) : (
              <Mic className="size-4.5" strokeWidth={1.8} />
            )}
          </button>
          <button
            type="button"
            disabled={!canSend}
            onClick={submit}
            aria-label="Send prompt"
            className={cn(
              "flex size-9 items-center justify-center rounded-full transition-colors",
              canSend
                ? "bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                : "bg-elevated text-muted-foreground cursor-not-allowed",
            )}
          >
            {isGenerating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowUp className="size-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
