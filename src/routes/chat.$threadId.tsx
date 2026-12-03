import * as React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, Play, Square, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { PromptComposer, type ComposerSubmitPayload } from "@/components/chat/prompt-composer";
import { VidoraMark } from "@/components/vidora/brand-mark";
import { buildSimulatedReply } from "@/lib/mock-ai";
import {
  playSimulatedVoice,
  stopSimulatedVoice,
  useVidora,
  type CreationMode,
} from "@/lib/vidora-store";

export const Route = createFileRoute("/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "Conversation — Vidora" },
      { name: "description", content: "Active Vidora AI conversation thread." },
      { property: "og:title", content: "Conversation — Vidora" },
      { property: "og:description", content: "Active Vidora AI conversation thread." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatThreadPage,
});

function ChatThreadPage() {
  const { threadId } = Route.useParams();
  const { threads, appendMessage } = useVidora();
  const thread = threads.find((t) => t.id === threadId);

  const [mode, setMode] = React.useState<CreationMode>(thread?.mode ?? "assistant");
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [playingId, setPlayingId] = React.useState<string | null>(null);
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (thread) setMode(thread.mode);
  }, [threadId, thread?.mode]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages.length, isGenerating]);

  React.useEffect(() => () => stopSimulatedVoice(), []);

  const handleSend = (payload: ComposerSubmitPayload) => {
    appendMessage(threadId, {
      id: `u-${Date.now().toString(36)}`,
      role: "user",
      mode: payload.mode,
      content: payload.text,
      createdAt: "Just now",
      ...(payload.attachments.length > 0 ? { attachments: payload.attachments } : {}),
    });
    setIsGenerating(true);
    window.setTimeout(() => {
      appendMessage(threadId, buildSimulatedReply(payload.text, payload.mode, payload.options));
      setIsGenerating(false);
    }, 750);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard");
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const toggleAudio = (id: string, text: string) => {
    if (playingId === id) {
      stopSimulatedVoice();
      setPlayingId(null);
    } else {
      setPlayingId(id);
      playSimulatedVoice(text);
      window.setTimeout(() => setPlayingId((cur) => (cur === id ? null : cur)), 4500);
    }
  };

  if (!thread) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <h1 className="text-lg font-semibold text-foreground">Conversation not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This thread may have been deleted or hasn't started yet.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Start a new chat
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {thread.messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl border border-border-strong bg-elevated px-4 py-3 text-sm leading-relaxed text-foreground sm:max-w-[75%]">
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {msg.attachments.map((att) => (
                          <span
                            key={att.id}
                            className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            {att.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-3.5">
                <VidoraMark className="mt-0.5 size-7 shrink-0" />
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="text-sm leading-7 text-foreground whitespace-pre-wrap">
                    {msg.content}
                  </div>

                  {msg.media && msg.media.type === "image" && msg.media.url && (
                    <div className="max-w-md overflow-hidden rounded-xl border border-border bg-surface">
                      <img
                        src={msg.media.url}
                        alt={msg.media.title}
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />
                      <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                        <span className="truncate font-medium text-foreground">
                          {msg.media.title}
                        </span>
                        <span className="shrink-0 font-mono text-muted-foreground">
                          {msg.media.meta}
                        </span>
                      </div>
                    </div>
                  )}

                  {msg.media && msg.media.type === "video" && msg.media.url && (
                    <div className="max-w-lg overflow-hidden rounded-xl border border-border bg-surface">
                      <div className="relative aspect-video w-full bg-background">
                        <img
                          src={msg.media.url}
                          alt={msg.media.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => toast("Simulated video preview playing")}
                          aria-label="Play video preview"
                          className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full border border-border-strong bg-background/80 text-foreground transition-colors hover:bg-background cursor-pointer"
                        >
                          <Play className="ml-0.5 size-5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                        <span className="truncate font-medium text-foreground">
                          {msg.media.title}
                        </span>
                        <span className="shrink-0 font-mono text-muted-foreground">
                          {msg.media.meta}
                        </span>
                      </div>
                    </div>
                  )}

                  {msg.media && msg.media.type === "audio" && (
                    <div className="flex max-w-md items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleAudio(msg.id, msg.content)}
                        aria-label={playingId === msg.id ? "Stop audio" : "Play audio"}
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground cursor-pointer"
                      >
                        {playingId === msg.id ? (
                          <Square className="size-3.5" />
                        ) : (
                          <Play className="ml-0.5 size-4" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-foreground">
                          {msg.media.title}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {msg.media.meta}
                        </p>
                      </div>
                      <Volume2 className="size-4 shrink-0 text-muted-foreground" />
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <Check className="size-3.5 text-success" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      <span>{copiedId === msg.id ? "Copied" : "Copy"}</span>
                    </button>
                    <span className="text-[11px] text-muted-foreground">{msg.createdAt}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {isGenerating && (
            <div className="flex items-start gap-3.5">
              <VidoraMark className="mt-0.5 size-7 shrink-0" />
              <div className="flex items-center gap-1.5 py-2 text-xs text-muted-foreground">
                <span className="size-1.5 animate-pulse rounded-full bg-primary-soft" />
                <span>Vidora is crafting your response...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="sticky bottom-16 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-xs md:bottom-0 md:px-8">
        <div className="mx-auto max-w-3xl">
          <PromptComposer
            mode={mode}
            onModeChange={setMode}
            onSubmit={handleSend}
            isGenerating={isGenerating}
            autoFocusKey={threadId}
          />
        </div>
      </div>
    </div>
  );
}
