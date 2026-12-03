import * as React from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { CREATIVE_ARTWORK, refreshPlaceholder } from "@/lib/artwork";
const {
  architecture: sampleArchitecture,
  product: sampleProduct,
  cinema: sampleCinema,
  portrait: samplePortrait,
} = CREATIVE_ARTWORK;

export type CreationMode = "assistant" | "image" | "video" | "voice";
export type AssetType = "image" | "video" | "audio" | "voice";
export type BillingFrequency = "monthly" | "annual";
export type PlanId = "creator" | "business" | "elite";

export interface MessageAttachment {
  id: string;
  name: string;
  kind: "image" | "file";
  previewUrl?: string;
}

export interface MessageMedia {
  type: "image" | "video" | "audio";
  url?: string;
  title: string;
  meta: string;
  durationSec?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  mode: CreationMode;
  content: string;
  createdAt: string;
  attachments?: MessageAttachment[];
  media?: MessageMedia;
}

export interface ConversationThread {
  id: string;
  title: string;
  mode: CreationMode;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface VoiceProfile {
  id: string;
  name: string;
  language: string;
  accent: string;
  tone: string;
  source: "studio" | "recorded" | "cloned";
  createdAt: string;
  sampleText: string;
}

export interface AssetItem {
  id: string;
  title: string;
  type: AssetType;
  createdAt: string;
  meta: string;
  prompt?: string;
  thumbnailUrl?: string;
  durationSec?: number;
  sizeLabel: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  category: "creation" | "billing" | "system";
}

export interface SupportMessage {
  id: string;
  sender: "user" | "support";
  text: string;
  category?: string;
  attachmentName?: string;
  createdAt: string;
}

export interface BillingReceipt {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: "paid" | "pending" | "refunded";
}

export interface VidoraUser {
  signedIn: boolean;
  name: string;
  email: string;
  handle: string;
  initials: string;
  avatarUrl?: string;
}

export interface AssistantPreferences {
  defaultMode: CreationMode;
  tone: "balanced" | "concise" | "editorial";
  autoSaveAssets: boolean;
}

export const SAMPLE_MEDIA = {
  architecture: sampleArchitecture,
  product: sampleProduct,
  cinema: sampleCinema,
  portrait: samplePortrait,
};

export const PLAN_CATALOG: Array<{
  id: PlanId;
  name: string;
  creditsMonthly: number;
  monthlyPrice: string;
  monthlyNumeric: number;
  tagline: string;
}> = [
  {
    id: "creator",
    name: "Creator",
    creditsMonthly: 100,
    monthlyPrice: "$39.99",
    monthlyNumeric: 39.99,
    tagline: "Essential monthly allowance for independent creators.",
  },
  {
    id: "business",
    name: "Business",
    creditsMonthly: 350,
    monthlyPrice: "$97",
    monthlyNumeric: 97,
    tagline: "Higher creative throughput for studios and growing teams.",
  },
  {
    id: "elite",
    name: "Elite",
    creditsMonthly: 750,
    monthlyPrice: "$199",
    monthlyNumeric: 199,
    tagline: "Maximum monthly capacity for high-volume production.",
  },
];

interface VidoraPersistedState {
  user: VidoraUser;
  creatorCoins: number;
  activePlanId: PlanId | null;
  threads: ConversationThread[];
  voices: VoiceProfile[];
  assets: AssetItem[];
  notifications: NotificationItem[];
  supportMessages: SupportMessage[];
  receipts: BillingReceipt[];
  assistantPrefs: AssistantPreferences;
}

const STORAGE_KEY = "vidora_frontend_state_v1";

const INITIAL_STATE: VidoraPersistedState = {
  user: {
    signedIn: false,
    name: "Creator",
    email: "",
    handle: "@creator",
    initials: "V",
  },
  creatorCoins: 120,
  activePlanId: null,
  threads: [
    {
      id: "thr-launch-film",
      title: "Product launch teaser script & visual direction",
      mode: "assistant",
      updatedAt: "2h ago",
      messages: [
        {
          id: "m-1",
          role: "user",
          mode: "assistant",
          content:
            "Draft a 30-second voiceover script and shot rhythm for a minimalist ceramic espresso vessel launch.",
          createdAt: "2h ago",
        },
        {
          id: "m-2",
          role: "assistant",
          mode: "assistant",
          content:
            'Here is a restrained 30-second pacing plan designed for a calm studio voiceover:\n\n1. **00:00 – 00:07 (Macro texture)** — Slow dolly across dark slate. *"Good rituals don\'t ask for attention."*\n2. **00:07 – 00:16 (Pour & steam)** — High-frame-rate crema pour under directional rim light. *"Every contour is thrown by hand to hold heat without rushing the moment."*\n3. **00:16 – 00:24 (Studio still)** — Hold on the matte obsidian silhouette. *"Engineered for silence. Finished for daily use."*\n4. **00:24 – 00:30 (End card)** — Clean cut to wordmark.\n\nYou can send this script directly to **Voice Studio** or generate the key frames in **Image Studio**.',
          createdAt: "2h ago",
        },
      ],
    },
    {
      id: "thr-nordic-clip",
      title: "Nordic fjord twilight motion sequence",
      mode: "video",
      updatedAt: "Yesterday",
      messages: [
        {
          id: "m-3",
          role: "user",
          mode: "video",
          content:
            "Slow aerial glide over misty Nordic fjords at blue hour with subtle warm shoreline lights.",
          createdAt: "Yesterday",
        },
        {
          id: "m-4",
          role: "assistant",
          mode: "video",
          content: "Generated a 6-second 16:9 atmospheric preview clip.",
          createdAt: "Yesterday",
          media: {
            type: "video",
            url: sampleCinema,
            title: "Nordic Fjord — Blue Hour Glide",
            meta: "6s · 16:9 · 24fps",
            durationSec: 6,
          },
        },
      ],
    },
  ],
  voices: [
    {
      id: "v-clara",
      name: "Clara",
      language: "English",
      accent: "Neutral Studio",
      tone: "Warm & Editorial",
      source: "studio",
      createdAt: "Studio Library",
      sampleText: "Clear, composed narration built for product films and storytelling.",
    },
    {
      id: "v-marcus",
      name: "Marcus",
      language: "English",
      accent: "British",
      tone: "Measured & Deep",
      source: "studio",
      createdAt: "Studio Library",
      sampleText: "Grounded documentary cadence with crisp articulation.",
    },
    {
      id: "v-elena",
      name: "Elena",
      language: "Spanish / English",
      accent: "Bilingual",
      tone: "Conversational",
      source: "studio",
      createdAt: "Studio Library",
      sampleText: "Natural modern delivery for tutorials, explainers, and creator updates.",
    },
    {
      id: "v-sora",
      name: "Sora",
      language: "Japanese / English",
      accent: "Soft",
      tone: "Calm & Intimate",
      source: "studio",
      createdAt: "Studio Library",
      sampleText: "Gentle, low-fatigue voice suited for audiobooks and calm guides.",
    },
  ],
  assets: [
    {
      id: "ast-1",
      title: "Obsidian Espresso Vessel",
      type: "image",
      createdAt: "Today, 14:20",
      meta: "1024 × 1024 · Studio",
      prompt: "Matte obsidian ceramic espresso vessel on dark slate with rim lighting",
      thumbnailUrl: sampleProduct,
      sizeLabel: "2.4 MB",
    },
    {
      id: "ast-2",
      title: "Concrete Gallery Twilight",
      type: "image",
      createdAt: "Today, 11:05",
      meta: "1024 × 1024 · Editorial",
      prompt: "Brutalist concrete gallery interior at dusk with tall skylight",
      thumbnailUrl: sampleArchitecture,
      sizeLabel: "3.1 MB",
    },
    {
      id: "ast-3",
      title: "Nordic Fjord Glide",
      type: "video",
      createdAt: "Yesterday",
      meta: "6s · 16:9 · 24fps",
      prompt: "Slow aerial glide over misty Nordic fjords at blue hour",
      thumbnailUrl: sampleCinema,
      durationSec: 6,
      sizeLabel: "14.8 MB",
    },
    {
      id: "ast-4",
      title: "Director Studio Portrait",
      type: "video",
      createdAt: "2 days ago",
      meta: "8s · Talking Portrait",
      prompt: "Calm studio keynote delivery with soft directional key light",
      thumbnailUrl: samplePortrait,
      durationSec: 8,
      sizeLabel: "18.2 MB",
    },
    {
      id: "ast-5",
      title: "Launch Teaser Narration — Clara",
      type: "audio",
      createdAt: "Today, 15:02",
      meta: "0:28 · Clara · English",
      prompt: "Good rituals don't ask for attention. Every contour is thrown by hand...",
      durationSec: 28,
      sizeLabel: "1.1 MB",
    },
  ],
  notifications: [
    {
      id: "n-1",
      title: "Voice generation complete",
      body: '"Launch Teaser Narration — Clara" is ready to preview in Assets.',
      createdAt: "18m ago",
      read: false,
      category: "creation",
    },
    {
      id: "n-2",
      title: "Video preview rendered",
      body: '"Nordic Fjord Glide" finished rendering in 16:9 studio quality.',
      createdAt: "Yesterday",
      read: false,
      category: "creation",
    },
    {
      id: "n-3",
      title: "Welcome to Vidora",
      body: "Explore Assistant, Voice Studio, Image, and Video from one unified workspace.",
      createdAt: "3 days ago",
      read: true,
      category: "system",
    },
  ],
  supportMessages: [
    {
      id: "sup-1",
      sender: "support",
      text: "Welcome to Vidora Support. Choose a topic below or describe what you need help with — we'll guide you through it step by step.",
      createdAt: "Today",
    },
  ],
  receipts: [
    {
      id: "INV-2026-0142",
      date: "Nov 14, 2026",
      description: "Creator Coins Top-Up (120 Coins)",
      amount: "$19.00",
      status: "paid",
    },
    {
      id: "INV-2026-0098",
      date: "Oct 14, 2026",
      description: "Creator Plan — Monthly Trial",
      amount: "$39.99",
      status: "paid",
    },
  ],
  assistantPrefs: {
    defaultMode: "assistant",
    tone: "balanced",
    autoSaveAssets: true,
  },
};

interface VidoraContextValue extends VidoraPersistedState {
  hydrated: boolean;
  unreadCount: number;
  createThread: (initialMode?: CreationMode) => ConversationThread;
  deleteThread: (id: string) => void;
  renameThread: (id: string, title: string) => void;
  appendMessage: (threadId: string, msg: ChatMessage, newTitle?: string) => void;
  addVoice: (voice: VoiceProfile) => void;
  deleteVoice: (id: string) => void;
  addAsset: (asset: AssetItem) => void;
  deleteAsset: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  addSupportMessage: (msg: SupportMessage) => void;
  updateUser: (patch: Partial<VidoraUser>) => void;
  addCreatorCoins: (amount: number) => void;
  spendCreatorCoins: (amount: number) => boolean;
  updateAssistantPrefs: (patch: Partial<AssistantPreferences>) => void;
  syncAuthUser: (authUser: User | null) => Promise<void>;
  saveProfile: (patch: { name: string; avatarUrl?: string }) => Promise<string | null>;
  saveAssistantPrefs: (patch: Partial<AssistantPreferences>) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const VidoraContext = React.createContext<VidoraContextValue | null>(null);

export function VidoraProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<VidoraPersistedState>(INITIAL_STATE);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<VidoraPersistedState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          assets: (parsed.assets ?? prev.assets).map((asset) =>
            asset.thumbnailUrl
              ? { ...asset, thumbnailUrl: refreshPlaceholder(asset.thumbnailUrl) }
              : asset,
          ),
          threads: (parsed.threads ?? prev.threads).map((thread) => ({
            ...thread,
            messages: thread.messages.map((message) =>
              message.media?.url
                ? {
                    ...message,
                    media: { ...message.media, url: refreshPlaceholder(message.media.url) },
                  }
                : message,
            ),
          })),
        }));
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  const updateState = React.useCallback(
    (updater: (prev: VidoraPersistedState) => VidoraPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [],
  );

  const createThread = React.useCallback(
    (initialMode: CreationMode = "assistant"): ConversationThread => {
      const thread: ConversationThread = {
        id: `thr-${Date.now().toString(36)}`,
        title: "New conversation",
        mode: initialMode,
        updatedAt: "Just now",
        messages: [],
      };
      updateState((prev) => ({ ...prev, threads: [thread, ...prev.threads] }));
      return thread;
    },
    [updateState],
  );

  const deleteThread = React.useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        threads: prev.threads.filter((t) => t.id !== id),
      }));
    },
    [updateState],
  );

  const renameThread = React.useCallback(
    (id: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      updateState((prev) => ({
        ...prev,
        threads: prev.threads.map((t) => (t.id === id ? { ...t, title: trimmed } : t)),
      }));
    },
    [updateState],
  );

  const appendMessage = React.useCallback(
    (threadId: string, msg: ChatMessage, newTitle?: string) => {
      updateState((prev) => {
        const exists = prev.threads.some((t) => t.id === threadId);
        if (!exists) {
          const created: ConversationThread = {
            id: threadId,
            title: newTitle ?? msg.content.slice(0, 48),
            mode: msg.mode,
            updatedAt: "Just now",
            messages: [msg],
          };
          return { ...prev, threads: [created, ...prev.threads] };
        }
        return {
          ...prev,
          threads: prev.threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  title: newTitle && t.messages.length === 0 ? newTitle : t.title,
                  mode: msg.mode,
                  updatedAt: "Just now",
                  messages: [...t.messages, msg],
                }
              : t,
          ),
        };
      });
    },
    [updateState],
  );

  const addVoice = React.useCallback(
    (voice: VoiceProfile) => {
      updateState((prev) => ({ ...prev, voices: [voice, ...prev.voices] }));
    },
    [updateState],
  );

  const deleteVoice = React.useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        voices: prev.voices.filter((v) => v.id !== id),
      }));
    },
    [updateState],
  );

  const addAsset = React.useCallback(
    (asset: AssetItem) => {
      updateState((prev) => ({ ...prev, assets: [asset, ...prev.assets] }));
    },
    [updateState],
  );

  const deleteAsset = React.useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        assets: prev.assets.filter((a) => a.id !== id),
      }));
    },
    [updateState],
  );

  const markNotificationRead = React.useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [updateState],
  );

  const markAllNotificationsRead = React.useCallback(() => {
    updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [updateState]);

  const clearNotifications = React.useCallback(() => {
    updateState((prev) => ({ ...prev, notifications: [] }));
  }, [updateState]);

  const addSupportMessage = React.useCallback(
    (msg: SupportMessage) => {
      updateState((prev) => ({
        ...prev,
        supportMessages: [...prev.supportMessages, msg],
      }));
    },
    [updateState],
  );

  const updateUser = React.useCallback(
    (patch: Partial<VidoraUser>) => {
      updateState((prev) => {
        const nextName = patch.name ?? prev.user.name;
        return {
          ...prev,
          user: {
            ...prev.user,
            ...patch,
            initials: nextName.trim().charAt(0).toUpperCase() || "V",
          },
        };
      });
    },
    [updateState],
  );

  const addCreatorCoins = React.useCallback(
    (amount: number) => {
      updateState((prev) => ({
        ...prev,
        creatorCoins: prev.creatorCoins + amount,
      }));
    },
    [updateState],
  );

  const spendCreatorCoins = React.useCallback(
    (amount: number) => {
      if (state.creatorCoins < amount) return false;
      updateState((prev) => ({
        ...prev,
        creatorCoins: Math.max(0, prev.creatorCoins - amount),
      }));
      return true;
    },
    [state.creatorCoins, updateState],
  );

  const updateAssistantPrefs = React.useCallback(
    (patch: Partial<AssistantPreferences>) => {
      updateState((prev) => ({
        ...prev,
        assistantPrefs: { ...prev.assistantPrefs, ...patch },
      }));
    },
    [updateState],
  );

  const syncAuthUser = React.useCallback(
    async (authUser: User | null) => {
      if (!authUser) {
        updateState((prev) => ({ ...prev, user: { ...prev.user, signedIn: false } }));
        return;
      }

      const metadata = authUser.user_metadata as Record<string, unknown>;
      const metadataName = metadata["full_name"] ?? metadata["name"];
      const metadataAvatar = metadata["avatar_url"] ?? metadata["picture"];
      const fallbackName =
        typeof metadataName === "string" && metadataName.trim()
          ? metadataName.trim()
          : authUser.email?.split("@")[0] || "Creator";

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("full_name, avatar_url, default_mode, tone, auto_save_assets")
        .eq("id", authUser.id)
        .maybeSingle();

      if (error) {
        console.error("Unable to load Vidora profile", error.message);
      } else if (!profile) {
        const { error: createError } = await supabase.from("profiles").upsert({
          id: authUser.id,
          full_name: fallbackName,
          ...(typeof metadataAvatar === "string" ? { avatar_url: metadataAvatar } : {}),
        });
        if (createError) console.error("Unable to initialize Vidora profile", createError.message);
      }

      const displayName = profile?.full_name?.trim() || fallbackName;
      let avatarUrl =
        profile?.avatar_url ?? (typeof metadataAvatar === "string" ? metadataAvatar : undefined);
      if (avatarUrl && !avatarUrl.startsWith("http")) {
        const { data: signedAvatar, error: avatarError } = await supabase.storage
          .from("avatars")
          .createSignedUrl(avatarUrl, 60 * 60 * 24 * 7);
        if (avatarError) console.error("Unable to load profile avatar", avatarError.message);
        if (signedAvatar) avatarUrl = signedAvatar.signedUrl;
      }

      updateState((prev) => {
        const savedMode = profile?.default_mode;
        const savedTone = profile?.tone;
        const defaultMode = ["assistant", "image", "video", "voice"].includes(savedMode ?? "")
          ? (savedMode as CreationMode)
          : prev.assistantPrefs.defaultMode;
        const tone = ["balanced", "concise", "editorial"].includes(savedTone ?? "")
          ? (savedTone as AssistantPreferences["tone"])
          : prev.assistantPrefs.tone;

        return {
          ...prev,
          user: {
            signedIn: true,
            name: displayName,
            email: authUser.email ?? prev.user.email,
            handle: `@${displayName.toLowerCase().replace(/[^a-z0-9]/g, "") || "creator"}`,
            initials: displayName.charAt(0).toUpperCase(),
            ...(avatarUrl ? { avatarUrl } : {}),
          },
          assistantPrefs: {
            defaultMode,
            tone,
            autoSaveAssets: profile?.auto_save_assets ?? prev.assistantPrefs.autoSaveAssets,
          },
        };
      });
    },
    [updateState],
  );

  const saveProfile = React.useCallback(
    async (patch: { name: string; avatarUrl?: string }) => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return "Your session has expired. Please sign in again.";

      const payload: { full_name: string; updated_at: string; avatar_url?: string } = {
        full_name: patch.name.trim(),
        updated_at: new Date().toISOString(),
      };
      if (patch.avatarUrl !== undefined) payload.avatar_url = patch.avatarUrl;

      const { error } = await supabase.from("profiles").update(payload).eq("id", authUser.id);
      if (error) return error.message;
      updateUser({ name: patch.name.trim() });
      await syncAuthUser(authUser);
      return null;
    },
    [syncAuthUser, updateUser],
  );

  const saveAssistantPrefs = React.useCallback(
    async (patch: Partial<AssistantPreferences>) => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return "Your session has expired. Please sign in again.";

      const payload: {
        updated_at: string;
        default_mode?: CreationMode;
        tone?: AssistantPreferences["tone"];
        auto_save_assets?: boolean;
      } = {
        updated_at: new Date().toISOString(),
      };
      if (patch.defaultMode !== undefined) payload.default_mode = patch.defaultMode;
      if (patch.tone !== undefined) payload.tone = patch.tone;
      if (patch.autoSaveAssets !== undefined) payload.auto_save_assets = patch.autoSaveAssets;

      const { error } = await supabase.from("profiles").update(payload).eq("id", authUser.id);
      if (error) return error.message;
      updateAssistantPrefs(patch);
      return null;
    },
    [updateAssistantPrefs],
  );

  const signOut = React.useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    updateState((prev) => ({ ...prev, user: { ...prev.user, signedIn: false } }));
  }, [updateState]);

  const unreadCount = React.useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const value: VidoraContextValue = {
    ...state,
    hydrated,
    unreadCount,
    createThread,
    deleteThread,
    renameThread,
    appendMessage,
    addVoice,
    deleteVoice,
    addAsset,
    deleteAsset,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    addSupportMessage,
    updateUser,
    addCreatorCoins,
    spendCreatorCoins,
    updateAssistantPrefs,
    syncAuthUser,
    saveProfile,
    saveAssistantPrefs,
    signOut,
  };

  return <VidoraContext.Provider value={value}>{children}</VidoraContext.Provider>;
}

export function useVidora() {
  const ctx = React.useContext(VidoraContext);
  if (!ctx) throw new Error("useVidora must be used inside VidoraProvider");
  return ctx;
}

export function playSimulatedVoice(text: string, rate = 1.0) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Math.min(1.6, Math.max(0.6, rate));
  window.speechSynthesis.speak(utterance);
}

export function stopSimulatedVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
}
