import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp, Paperclip, X } from "lucide-react";
import { VidoraMark } from "@/components/vidora/brand-mark";
import { useVidora } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Help & Support — Vidora" },
      {
        name: "description",
        content: "Get assistance with your Vidora account, Creator Coins, and creative studios.",
      },
      { property: "og:title", content: "Help & Support — Vidora" },
      {
        property: "og:description",
        content: "Get assistance with your Vidora account, Creator Coins, and creative studios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SupportPage,
});

const CATEGORIES = [
  "Account & profile",
  "Subscription",
  "Creator Coins or credits",
  "Failed image generation",
  "Failed video generation",
  "Voice generation problems",
  "Payment issues",
  "General assistance",
];

function SupportPage() {
  const { supportMessages, addSupportMessage } = useVidora();
  const fileRef = React.useRef<HTMLInputElement | null>(null);

  const [category, setCategory] = React.useState(CATEGORIES[0]!);
  const [input, setInput] = React.useState("");
  const [attachment, setAttachment] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    addSupportMessage({
      id: `su-${Date.now().toString(36)}`,
      sender: "user",
      text: trimmed,
      category,
      ...(attachment ? { attachmentName: attachment } : {}),
      createdAt: "Just now",
    });
    setInput("");
    setAttachment(null);
    setSending(true);

    window.setTimeout(() => {
      addSupportMessage({
        id: `sa-${Date.now().toString(36)}`,
        sender: "support",
        text: `Thanks for reaching out about "${category}". This is a simulated frontend support response — once connected to Vidora's live support service, your message and diagnostics will be routed directly to the support team.`,
        createdAt: "Just now",
      });
      setSending(false);
    }, 750);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Help & Support
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a topic and describe your issue for guided assistance.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" />
          Support ready
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-xs transition-colors cursor-pointer",
              category === cat
                ? "border-primary bg-elevated font-medium text-foreground"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Conversation */}
      <div className="mt-5 flex-1 space-y-4 overflow-y-auto rounded-xl border border-border bg-surface p-4 sm:p-5">
        {supportMessages.map((m) => (
          <div
            key={m.id}
            className={cn("flex gap-3", m.sender === "user" ? "justify-end" : "items-start")}
          >
            {m.sender === "support" && <VidoraMark className="mt-0.5 size-6 shrink-0" />}
            <div
              className={cn(
                "max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed",
                m.sender === "user"
                  ? "border border-border-strong bg-elevated text-foreground"
                  : "bg-background text-foreground border border-border",
              )}
            >
              {m.category && (
                <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-primary-soft">
                  {m.category}
                </p>
              )}
              <p>{m.text}</p>
              {m.attachmentName && (
                <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                  Attached: {m.attachmentName}
                </p>
              )}
            </div>
          </div>
        ))}
        {sending && (
          <p className="text-xs text-muted-foreground">Support is drafting a response...</p>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="mt-3 rounded-xl border border-border bg-surface p-2.5"
      >
        {attachment && (
          <div className="mb-2 flex items-center justify-between rounded-md bg-elevated px-2.5 py-1.5 text-xs text-foreground">
            <span className="truncate">{attachment}</span>
            <button
              type="button"
              onClick={() => setAttachment(null)}
              aria-label="Remove attachment"
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setAttachment(f.name);
              e.target.value = "";
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Attach screenshot or file"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground cursor-pointer"
          >
            <Paperclip className="size-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Describe your ${category.toLowerCase()} question...`}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            aria-label="Send support message"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground disabled:opacity-40 cursor-pointer"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
