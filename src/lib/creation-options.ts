export interface CreationModel {
  id: string;
  name: string;
  detail: string;
}

export interface CreationOptions {
  aspectRatio: string;
  duration: string;
  talking: boolean;
  model: string;
  voiceId: string;
  language: string;
  style: string;
  motion: string;
  quality: string;
}

export const DEFAULT_CREATION_OPTIONS: CreationOptions = {
  aspectRatio: "16:9",
  duration: "6s",
  talking: false,
  model: "nano-banana-2",
  voiceId: "v-clara",
  language: "English",
  style: "editorial",
  motion: "balanced",
  quality: "2K",
};

export const IMAGE_MODELS: CreationModel[] = [
  { id: "nano-banana-2", name: "Nano Banana 2", detail: "Detailed 4K images and product visuals" },
  {
    id: "nano-banana-pro",
    name: "Nano Banana Pro",
    detail: "Precise layouts, text, and reference edits",
  },
  { id: "seedream-5", name: "Seedream 5", detail: "Visual reasoning and high-resolution output" },
  { id: "flux-2", name: "FLUX 2", detail: "Fast creative exploration and natural textures" },
];

export const VIDEO_MODELS: CreationModel[] = [
  { id: "seedance-2", name: "Seedance 2", detail: "Realistic motion with integrated scene audio" },
  { id: "kling-2", name: "Kling 2", detail: "Longer, coherent multi-shot sequences" },
  { id: "veo-3", name: "Veo 3", detail: "Cinematic scenes with synchronized sound" },
  { id: "vidora-dop", name: "Vidora DoP", detail: "Directed camera moves from a reference frame" },
];

export const VOICE_MODELS: CreationModel[] = [
  {
    id: "vidora-voice-2",
    name: "Vidora Voice 2",
    detail: "Balanced, natural narration for everyday scripts",
  },
  {
    id: "multilingual-v2",
    name: "Multilingual v2",
    detail: "Consistent narration across supported languages",
  },
  {
    id: "expressive-v3",
    name: "Expressive v3",
    detail: "Nuanced delivery for expressive performances",
  },
];

export function modelsForMode(mode: "image" | "video" | "voice") {
  return mode === "image" ? IMAGE_MODELS : mode === "video" ? VIDEO_MODELS : VOICE_MODELS;
}

export function defaultModelForMode(mode: "image" | "video" | "voice") {
  return modelsForMode(mode)[0]!.id;
}

export function getCreationCost(mode: "image" | "video" | "voice", duration = "6s") {
  if (mode === "image") return 10;
  if (mode === "voice") return 15;
  return duration === "4s" ? 20 : duration === "10s" ? 45 : 30;
}

// Frontend draft limit; provider limits are validated by the generation service.
export const IMAGE_PROMPT_MAX_LENGTH = 5000;
export function clampImagePrompt(value: string) {
  return value.slice(0, IMAGE_PROMPT_MAX_LENGTH);
}
