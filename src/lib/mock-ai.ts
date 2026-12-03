import { SAMPLE_MEDIA, type ChatMessage, type CreationMode } from "@/lib/vidora-store";
import type { CreationOptions } from "@/lib/creation-options";

export function buildSimulatedReply(
  prompt: string,
  mode: CreationMode,
  options: CreationOptions,
): ChatMessage {
  const id = `msg-${Date.now().toString(36)}`;
  if (mode === "image") {
    const isArchitecture = /arch|build|gallery|concrete|room|interior/i.test(prompt);
    return {
      id,
      role: "assistant",
      mode,
      content: `Created an ${options.aspectRatio} ${options.style} frame. Open Image Studio to refine the model, resolution, or reference.`,
      createdAt: "Just now",
      media: {
        type: "image",
        url: isArchitecture ? SAMPLE_MEDIA.architecture : SAMPLE_MEDIA.product,
        title: prompt.slice(0, 44) || "Studio Visual",
        meta: `${options.aspectRatio} · ${options.quality}`,
      },
    };
  }
  if (mode === "video") {
    return {
      id,
      role: "assistant",
      mode,
      content: `Rendered a ${options.duration} ${options.motion} motion preview${options.talking ? " with talking delivery" : ""}. Open Video Studio for the full direction controls.`,
      createdAt: "Just now",
      media: {
        type: "video",
        url: options.talking ? SAMPLE_MEDIA.portrait : SAMPLE_MEDIA.cinema,
        title: prompt.slice(0, 44) || "Motion Preview",
        meta: `${options.duration} · ${options.aspectRatio}`,
        durationSec: parseInt(options.duration, 10) || 6,
      },
    };
  }
  if (mode === "voice") {
    return {
      id,
      role: "assistant",
      mode,
      content: `Synthesized your script in ${options.language}. Preview the audio below or refine the model and delivery in Voice Studio.`,
      createdAt: "Just now",
      media: {
        type: "audio",
        title: "Voice Preview",
        meta: `0:14 · ${options.language}`,
        durationSec: 14,
      },
    };
  }
  return {
    id,
    role: "assistant",
    mode: "assistant",
    content: `Here is a structured approach for "${prompt.slice(0, 72)}":\n\n1. **Core angle** — Keep the opening clear and specific so the audience grasps the idea in the first three seconds.\n2. **Visual rhythm** — Pair one establishing wide shot with two tactile detail frames to build contrast.\n3. **Next step** — Switch the mode selector below to **Image**, **Video**, or **Voice** to choose a model and configure the creation directly.`,
    createdAt: "Just now",
  };
}
