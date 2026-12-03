import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUp,
  CreditCard,
  Coins,
  Image,
  KeyRound,
  Mic2,
  UserRound,
  Plus,
  Volume2,
  Square,
  X,
  FileText,
  Link2,
  Film,
  AudioLines,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGuideVoice } from "@/components/guide/use-guide-voice";
import { toast } from "sonner";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { VidoraMark } from "@/components/vidora/brand-mark";

interface GuideMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: string[];
}

const TOPICS = [
  { label: "Choose a plan", prompt: "How do I choose and subscribe to a plan?", icon: CreditCard },
  { label: "Creator Coins", prompt: "How do Creator Coins and monthly Credits work?", icon: Coins },
  { label: "Create media", prompt: "How do I create an image, video, or voiceover?", icon: Image },
  { label: "Record my voice", prompt: "How do I record or clone my voice?", icon: Mic2 },
  {
    label: "Manage my profile",
    prompt: "How do I change my name, avatar, or preferences?",
    icon: UserRound,
  },
  { label: "Sign in & password", prompt: "How do I sign in or reset my password?", icon: KeyRound },
];

function answerFor(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("plan") || q.includes("subscri")) {
    return "Open **Settings → Billing** to compare Free, Creator Pro, Business, and Elite side by side. Creator includes **100 Credits monthly**, Business **350**, and Elite **750**.\n\nPaid plan changes are not available yet, so the current plan remains Free. You can still review every allowance and billing receipt from **Manage Plan**.";
  }
  if (q.includes("coin") || q.includes("credit")) {
    return "**Credits** are the monthly allowance attached to a subscription and do not roll over. **Creator Coins** are separate top-ups used for additional creation.\n\nSelect your coin balance in the top bar to open **Your plan**, review your remaining Creator Coins and monthly allowance, and find top-up packs. Top-ups are currently demonstrations; no payment is taken.";
  }
  if (q.includes("voice") || q.includes("record") || q.includes("clone")) {
    return "Open **Voice Studio**. Choose **Write** to generate narration, **Record** to capture and save a recording, or **Clone** to create a voice from an audio sample.\n\nFor cloning, use a clean recording and confirm that you have permission to use the speaker's voice.";
  }
  if (q.includes("image") || q.includes("video") || q.includes("create") || q.includes("media")) {
    return "Use the creation-mode selector beside the composer to choose **Image**, **Video**, or **Voice**. You can also open the dedicated studio for more controls.\n\nSelect the **+** button to attach an image, video, audio file, or document before sending your prompt.";
  }
  if (
    q.includes("profile") ||
    q.includes("avatar") ||
    q.includes("name") ||
    q.includes("preference")
  ) {
    return "Select your profile avatar to open **Settings**. Under **Account**, you can change your full name and upload a private avatar. Under **Preferences**, choose your default creation mode, writing tone, and automatic asset saving.";
  }
  if (q.includes("password") || q.includes("sign") || q.includes("login")) {
    return "On the sign-in page, choose **Continue with email**, then **Forgot password?**. Enter your account email and follow the secure reset link. Google and Apple users can continue with their original provider.";
  }
  return "I can guide you through **plans and billing, Creator Coins, image and video creation, Voice Studio, account settings, uploads, and password recovery**.\n\nChoose one of the topics above, or ask your question in a few words.";
}

export function VidoraGuide({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [messages, setMessages] = React.useState<GuideMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi, I'm **Vidora Guide**. I can help you find the right tool, understand your plan, or solve a common account issue. What do you need help with?",
    },
  ]);
  const [draft, setDraft] = React.useState("");
  const [attachments, setAttachments] = React.useState<string[]>([]);
  const [attachOpen, setAttachOpen] = React.useState(false);
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [link, setLink] = React.useState("");
  const [autoNarrate, setAutoNarrate] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const voice = useGuideVoice((text) => {
    setDraft(text);
  }, open);
  const [thinking, setThinking] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const ask = (question: string) => {
    const text = question.trim();
    if ((!text && attachments.length === 0) || thinking) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        content: text || "Attached files",
        ...(attachments.length ? { attachments: [...attachments] } : {}),
      },
    ]);
    const hasAttachments = attachments.length > 0;
    setAttachments([]);
    setDraft("");
    setThinking(true);
    timerRef.current = window.setTimeout(() => {
      const id = `a-${Date.now()}`;
      const answer =
        answerFor(text) +
        (hasAttachments
          ? "\n\nYour attachments are included for reference. This Guide preview cannot inspect file contents yet; describe the issue or share the relevant text."
          : "");
      setMessages((prev) => [...prev, { id, role: "assistant", content: answer }]);
      if (autoNarrate) voice.speak(id, answer);
      setThinking(false);
    }, 450);
  };

  const chooseFile = (accept: string) => {
    if (fileRef.current) {
      fileRef.current.accept = accept;
      fileRef.current.click();
    }
    setAttachOpen(false);
  };
  const addLink = () => {
    try {
      const url = new URL(link);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      setAttachments((prev) => [...prev, url.href]);
      setLink("");
      setLinkOpen(false);
    } catch {
      toast.error("Enter a valid web link starting with https://.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="right-3 bottom-3 left-auto top-auto flex h-[min(700px,calc(100dvh-1.5rem))] w-[calc(100%-1.5rem)] max-w-md translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl border-border bg-popover p-0 shadow-2xl sm:right-5 sm:bottom-5">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <VidoraMark className="guide-mark size-8" />
            <div>
              <DialogTitle className="text-sm font-semibold">Vidora Guide</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                Clear answers, right when you need them.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 border-b border-border p-3">
          {TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <Button
                variant="ghost"
                key={topic.label}
                type="button"
                onClick={() => ask(topic.prompt)}
                className="flex min-h-9 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground cursor-pointer"
              >
                <Icon className="size-3.5" strokeWidth={1.7} />
                {topic.label}
              </Button>
            );
          })}
        </div>

        <Conversation className="min-h-0 flex-1">
          <ConversationContent className="gap-5 p-4">
            {messages.map((message) => (
              <Message key={message.id} from={message.role} className="max-w-full">
                {message.role === "assistant" && (
                  <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                    <VidoraMark className="size-4" />
                    Vidora Guide
                  </div>
                )}
                <MessageContent
                  className={
                    message.role === "user"
                      ? "rounded-2xl bg-primary text-primary-foreground"
                      : "text-[13px] leading-6"
                  }
                >
                  <MessageResponse>{message.content}</MessageResponse>
                </MessageContent>
                {message.attachments && (
                  <div className="flex flex-wrap gap-1.5">
                    {message.attachments.map((name, index) => (
                      <span
                        key={index}
                        className="max-w-full truncate rounded-md border border-border bg-surface px-2 py-1 text-[10px] text-muted-foreground"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}
                {message.role === "assistant" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 self-start px-1 text-[10px] text-muted-foreground"
                    aria-label={
                      voice.speakingId === message.id ? "Stop narration" : "Read answer aloud"
                    }
                    onClick={() => voice.speak(message.id, message.content)}
                  >
                    {voice.speakingId === message.id ? (
                      <Square className="size-3" />
                    ) : (
                      <Volume2 className="size-3" />
                    )}
                    {voice.speakingId === message.id ? "Stop" : "Listen"}
                  </Button>
                )}
              </Message>
            ))}
            {thinking && <Shimmer className="text-xs">Finding the clearest answer…</Shimmer>}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="border-t border-border p-3">
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            aria-label="Guide attachment files"
            onChange={(event) => {
              const names = Array.from(event.target.files ?? []).map((file) => file.name);
              setAttachments((prev) => [...prev, ...names]);
              event.target.value = "";
            }}
          />
          {attachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {attachments.map((name, index) => (
                <span
                  key={index}
                  className="flex max-w-full items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-[10px]"
                >
                  <span className="truncate">{name}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-5 shrink-0"
                    aria-label={`Remove ${name}`}
                    onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                  >
                    <X className="size-3" />
                  </Button>
                </span>
              ))}
            </div>
          )}
          {linkOpen && (
            <form
              className="mb-2 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                addLink();
              }}
            >
              <input
                type="url"
                required
                value={link}
                onChange={(event) => setLink(event.target.value)}
                placeholder="https://"
                aria-label="Guide web link"
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs"
              />
              <Button type="submit" size="sm">
                Add link
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Cancel link"
                onClick={() => setLinkOpen(false)}
              >
                <X className="size-3" />
              </Button>
            </form>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
            className="rounded-xl border border-border bg-surface p-2"
          >
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={
                voice.listening ? "Listening…" : "Ask about plans, creation, or your account…"
              }
              aria-label="Ask Vidora Guide"
              rows={2}
              className="min-h-12 w-full resize-none bg-transparent px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
            />
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1">
                <Popover open={attachOpen} onOpenChange={setAttachOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Attach to Guide"
                    >
                      <Plus className="size-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent side="top" align="start" className="w-40 p-1">
                    {[
                      { label: "Image", accept: "image/*", icon: Image },
                      { label: "Video", accept: "video/*", icon: Film },
                      { label: "Audio", accept: "audio/*", icon: AudioLines },
                      { label: "Document", accept: ".pdf,.txt,.doc,.docx,.csv", icon: FileText },
                    ].map((item) => (
                      <Button
                        type="button"
                        key={item.label}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-xs"
                        onClick={() => chooseFile(item.accept)}
                      >
                        <item.icon className="size-3.5" />
                        {item.label}
                      </Button>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-xs"
                      onClick={() => {
                        setLinkOpen(true);
                        setAttachOpen(false);
                      }}
                    >
                      <Link2 className="size-3.5" />
                      Link
                    </Button>
                  </PopoverContent>
                </Popover>
                <Button
                  type="button"
                  variant={voice.listening ? "default" : "ghost"}
                  size="icon-sm"
                  aria-label={voice.listening ? "Stop voice input" : "Start voice chat"}
                  onClick={voice.startListening}
                  className={voice.listening ? "motion-safe:animate-pulse" : ""}
                >
                  {voice.listening ? <Square className="size-3.5" /> : <Mic2 className="size-4" />}
                </Button>
                <Button
                  type="button"
                  variant={autoNarrate ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label="Automatic voice replies"
                  aria-pressed={autoNarrate}
                  title="Automatic voice replies"
                  onClick={() => setAutoNarrate((value) => !value)}
                >
                  <Volume2 className="size-4" />
                </Button>
              </div>
              <Button
                type="submit"
                size="icon-sm"
                aria-label="Send to Guide"
                disabled={thinking || (!draft.trim() && !attachments.length)}
              >
                <ArrowUp className="size-4" />
              </Button>
            </div>
          </form>
          <div className="mt-2 flex justify-center gap-4 text-[11px] text-muted-foreground">
            <Link
              to="/support"
              onClick={() => onOpenChange(false)}
              className="hover:text-foreground"
            >
              Contact support
            </Link>
            <Link to="/plan" onClick={() => onOpenChange(false)} className="hover:text-foreground">
              View plans
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
