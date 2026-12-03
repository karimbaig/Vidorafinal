import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AudioLines, Clapperboard, Image as ImageIcon, Orbit } from "lucide-react";
import { PromptComposer, type ComposerSubmitPayload } from "@/components/chat/prompt-composer";
import { useVidora, type CreationMode } from "@/lib/vidora-store";
import { buildSimulatedReply } from "@/lib/mock-ai";
import { DEFAULT_CREATION_OPTIONS, defaultModelForMode } from "@/lib/creation-options";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Assistant — Vidora" },
      {
        name: "description",
        content: "Start a conversation or create images, video, and voice in Vidora.",
      },
      { property: "og:title", content: "Assistant — Vidora" },
      {
        property: "og:description",
        content: "Start a conversation or create images, video, and voice in Vidora.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const QUICK_STARTERS: Array<{
  label: string;
  prompt: string;
  mode: CreationMode;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    label: "Write a 30s launch script",
    prompt: "Write a calm 30-second voiceover script for a new hardware product reveal.",
    mode: "assistant",
    icon: Orbit,
  },
  {
    label: "Generate studio product frame",
    prompt: "Minimalist ceramic vessel on dark slate stone with soft rim lighting.",
    mode: "image",
    icon: ImageIcon,
  },
  {
    label: "Direct a cinematic clip",
    prompt: "Slow twilight aerial glide over misty Nordic fjords at blue hour.",
    mode: "video",
    icon: Clapperboard,
  },
  {
    label: "Voice a narration draft",
    prompt: "Welcome to Vidora. Everything you need to write, voice, and direct in one place.",
    mode: "voice",
    icon: AudioLines,
  },
];

function Index() {
  const navigate = useNavigate();
  const { createThread, appendMessage, assistantPrefs } = useVidora();
  const [mode, setMode] = React.useState<CreationMode>(assistantPrefs.defaultMode);

  const startConversation = (payload: ComposerSubmitPayload) => {
    const thread = createThread(payload.mode);
    const title = payload.text.slice(0, 52);
    appendMessage(
      thread.id,
      {
        id: `u-${Date.now().toString(36)}`,
        role: "user",
        mode: payload.mode,
        content: payload.text,
        createdAt: "Just now",
        ...(payload.attachments.length > 0 ? { attachments: payload.attachments } : {}),
      },
      title,
    );

    window.setTimeout(() => {
      appendMessage(thread.id, buildSimulatedReply(payload.text, payload.mode, payload.options));
    }, 650);

    navigate({ to: "/chat/$threadId", params: { threadId: thread.id } });
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 md:px-8">
      <div className="w-full max-w-2xl">
        <div className="scene-enter mb-7 text-center">
          <h1 className="text-[28px] font-medium leading-tight tracking-[-0.035em] text-foreground sm:text-4xl">
            What would you like to create?
          </h1>
          <p className="mt-2.5 text-sm text-muted-foreground">
            Start with an idea. Vidora will help you shape it.
          </p>
        </div>

        <PromptComposer
          mode={mode}
          onModeChange={setMode}
          onSubmit={startConversation}
          autoFocusKey="home"
        />

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {QUICK_STARTERS.map((starter) => {
            const Icon = starter.icon;
            return (
              <button
                key={starter.label}
                type="button"
                onClick={() =>
                  startConversation({
                    text: starter.prompt,
                    mode: starter.mode,
                    attachments: [],
                    options: {
                      ...DEFAULT_CREATION_OPTIONS,
                      model:
                        starter.mode === "assistant"
                          ? DEFAULT_CREATION_OPTIONS.model
                          : defaultModelForMode(starter.mode),
                    },
                  })
                }
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-surface/60 px-3.5 py-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:bg-surface hover:text-foreground cursor-pointer"
              >
                <Icon className="size-3.5 shrink-0 text-primary-soft" />
                <span>{starter.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
