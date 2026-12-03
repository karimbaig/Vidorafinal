import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Accessibility,
  Database,
  Plug,
  CircleHelp,
  Check,
  ChevronRight,
  Coins,
  CreditCard,
  LockKeyhole,
  LogOut,
  Monitor,
  Smartphone,
  RefreshCw,
  Receipt,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PlanComparison } from "@/components/account/plan-comparison";
import {
  AdditionalSettings,
  type AdditionalSection,
} from "@/components/account/additional-settings";
import { getPlanSummary } from "@/lib/plan-summary";
import { SegmentedControl } from "@/components/vidora/brand-mark";
import { supabase } from "@/integrations/supabase/client";
import { useVidora, type AssistantPreferences, type CreationMode } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

type SettingsSection =
  | "account"
  | "billing"
  | "preferences"
  | "notifications"
  | "privacy"
  | "security"
  | AdditionalSection;

const NAV_ITEMS: Array<{
  id: SettingsSection;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  {
    id: "account",
    label: "Account",
    description: "Profile, avatar, and Creator Coins",
    icon: UserRound,
  },
  {
    id: "billing",
    label: "Billing",
    description: "Plans, allowances, and receipts",
    icon: CreditCard,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Your default Vidora experience",
    icon: SlidersHorizontal,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Creation and account updates",
    icon: Bell,
  },
  {
    id: "security",
    label: "Security",
    description: "Password, devices, and active sessions",
    icon: LockKeyhole,
  },
  { id: "privacy", label: "Privacy", description: "Your content and data", icon: ShieldCheck },
  {
    id: "accessibility",
    label: "Accessibility",
    description: "Motion and reading size",
    icon: Accessibility,
  },
  {
    id: "data",
    label: "Data controls",
    description: "Export, content and account deletion",
    icon: Database,
  },
  { id: "connections", label: "Connected apps", description: "External connections", icon: Plug },
  {
    id: "help",
    label: "Help & about",
    description: "Support and product information",
    icon: CircleHelp,
  },
];

const SECTION_COPY: Record<SettingsSection, { title: string; description: string }> = {
  accessibility: {
    title: "Accessibility",
    description: "A comfortable experience on this browser.",
  },
  data: { title: "Data controls", description: "Export and manage your creative workspace." },
  connections: { title: "Connected apps", description: "Your external app connections." },
  help: { title: "Help & about", description: "Support for your Vidora workspace." },
  account: { title: "Profile", description: "Your personal details and workspace identity." },
  billing: {
    title: "Plans & billing",
    description: "Compare allowances clearly and manage your receipts.",
  },
  preferences: {
    title: "Preferences",
    description: "Choose how Vidora starts and responds for you.",
  },
  notifications: {
    title: "Notifications",
    description: "Keep track of finished creations and account activity.",
  },
  security: {
    title: "Security & devices",
    description: "Manage your password and where you are signed in.",
  },
  privacy: {
    title: "Privacy & session",
    description: "Understand your data and control your current session.",
  },
};

export function SettingsPanel({ onClose }: { onClose?: () => void }) {
  const navigate = useNavigate();
  const {
    user,
    creatorCoins,
    activePlanId,
    unreadCount,
    assistantPrefs,
    saveProfile,
    saveAssistantPrefs,
    signOut,
    syncAuthUser,
  } = useVidora();
  const [section, setSection] = React.useState<SettingsSection>("account");
  const [query, setQuery] = React.useState("");
  const [name, setName] = React.useState(user.name);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const currentPlan = getPlanSummary(activePlanId);
  const openPlan = () => {
    onClose?.();
    void navigate({ to: "/plan" });
  };
  const [signingOut, setSigningOut] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [changingPassword, setChangingPassword] = React.useState(false);
  const [device, setDevice] = React.useState<{ name: string; mobile: boolean } | null>(null);
  const [sessionStatus, setSessionStatus] = React.useState<"checking" | "verified" | "unavailable">(
    "checking",
  );
  const verifyDevice = React.useCallback(async () => {
    setSessionStatus("checking");
    const { data, error } = await supabase.auth.getUser();
    const agent = navigator.userAgent;
    const browser = agent.includes("Edg/")
      ? "Edge"
      : agent.includes("Firefox/")
        ? "Firefox"
        : agent.includes("Chrome/")
          ? "Chrome"
          : agent.includes("Safari/")
            ? "Safari"
            : "Browser";
    const platform = /Android/.test(agent)
      ? "Android"
      : /iPhone|iPad/.test(agent)
        ? "iOS"
        : /Windows/.test(agent)
          ? "Windows"
          : /Mac/.test(agent)
            ? "macOS"
            : "Linux";
    setDevice({ name: `${browser} on ${platform}`, mobile: /Android|iPhone|iPad/.test(agent) });
    setSessionStatus(data.user && !error ? "verified" : "unavailable");
  }, []);
  React.useEffect(() => {
    if (section === "security") void verifyDevice();
  }, [section, verifyDevice]);
  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("The new passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        current_password: currentPassword,
      });
      if (error) throw error;
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update your password.");
    } finally {
      setChangingPassword(false);
    }
  };
  const fileRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => setName(user.name), [user.name]);

  const filteredNav = NAV_ITEMS.filter((item) =>
    `${item.label} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const copy = SECTION_COPY[section];

  const handleSaveName = async () => {
    if (!name.trim()) {
      toast.error("Enter your full name.");
      return;
    }
    setSaving(true);
    const error = await saveProfile({ name });
    setSaving(false);
    if (error) toast.error(error);
    else toast.success("Profile updated");
  };

  const handleAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      toast.error("Choose a PNG, JPEG, or WebP image up to 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) throw new Error("Please sign in again before uploading an avatar.");
      const extension =
        file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${authUser.id}/avatar-${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const saveError = await saveProfile({ name: name.trim() || user.name, avatarUrl: path });
      if (saveError) throw new Error(saveError);
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The avatar could not be uploaded.");
    } finally {
      setUploading(false);
    }
  };

  const updatePreference = async (patch: Partial<AssistantPreferences>, message: string) => {
    const error = await saveAssistantPrefs(patch);
    if (error) toast.error(error);
    else toast.success(message);
  };

  const handleSignOut = async (scope: "local" | "global" = "local") => {
    setSigningOut(true);
    try {
      if (scope === "global") await signOut();
      else {
        const { error } = await supabase.auth.signOut({ scope: "local" });
        if (error) throw error;
        await syncAuthUser(null);
      }
      onClose?.();
      toast("Signed out of Vidora");
      navigate({ to: "/auth", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign out.");
    } finally {
      setSigningOut(false);
    }
  };

  const navigation = (mobile = false) => (
    <nav
      aria-label="Settings sections"
      className={cn(mobile ? "grid grid-cols-2 gap-1 p-2 sm:grid-cols-3" : "space-y-1")}
    >
      {filteredNav.map((item) => {
        const Icon = item.icon;
        const active = section === item.id;
        return (
          <Button
            variant="ghost"
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={cn(
              "flex min-w-0 items-center justify-start gap-3 rounded-lg text-left text-sm transition-colors cursor-pointer",
              mobile ? "h-10 gap-1.5 px-2 py-2 text-[11px]" : "h-10 w-full px-3 py-2.5",
              active
                ? "bg-elevated font-medium text-foreground"
                : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
            )}
          >
            <Icon
              className={cn("size-4 shrink-0", active && "text-primary-soft")}
              strokeWidth={1.7}
            />
            <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
            {item.id === "notifications" && unreadCount > 0 && (
              <span className="ml-auto shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                {unreadCount}
              </span>
            )}
          </Button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-background lg:flex">
        <div className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-3.5 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search settings"
              aria-label="Search settings"
              className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
            />
          </div>
        </div>
        <div className="px-2">{navigation()}</div>
        <div className="mt-auto space-y-3 px-2 py-4 text-left">
          <Button
            variant="ghost"
            className="h-10 w-full justify-start gap-3 px-3 text-left"
            disabled={signingOut || !user.signedIn}
            onClick={() => void handleSignOut()}
          >
            <LogOut className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 text-left">Sign out</span>
          </Button>
          <div className="mx-2 rounded-xl border border-border bg-surface p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">{currentPlan.name} plan</span>
              <span className="size-1.5 rounded-full bg-primary-soft" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Compare paid allowances in Billing.
            </p>
            <button
              type="button"
              onClick={() => setSection("billing")}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-primary-soft cursor-pointer"
            >
              Explore plans <ChevronRight className="size-3" />
            </button>
          </div>
        </div>
      </aside>

      <div className="border-b border-border lg:hidden">{navigation(true)}</div>

      <section className="min-w-0 flex-1 overflow-y-auto scrollbar-subtle">
        <div className="border-b border-border px-5 py-5 sm:px-7">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{copy.title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{copy.description}</p>
        </div>

        <div className="p-5 sm:p-7">
          {!user.signedIn && (
            <div className="mx-auto mb-5 flex max-w-2xl flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-foreground">
                Sign in to save your profile, avatar, and preferences securely.
              </p>
              <Button asChild size="sm" variant="outline">
                <Link to="/auth" onClick={onClose}>
                  Sign in
                </Link>
              </Button>
            </div>
          )}
          {(["accessibility", "data", "connections", "help"] as string[]).includes(section) && (
            <AdditionalSettings section={section as AdditionalSection} onClose={onClose} />
          )}
          {section === "security" && (
            <div className="mx-auto max-w-2xl space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Signed-in devices</h3>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Refresh session"
                    onClick={() => void verifyDevice()}
                    disabled={sessionStatus === "checking"}
                  >
                    <RefreshCw
                      className={cn("size-4", sessionStatus === "checking" && "animate-spin")}
                    />
                  </Button>
                </div>
                <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-background p-4">
                  {device?.mobile ? (
                    <Smartphone className="size-5 text-primary-soft" />
                  ) : (
                    <Monitor className="size-5 text-primary-soft" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{device?.name ?? "This device"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {sessionStatus === "checking"
                        ? "Checking session…"
                        : sessionStatus === "verified"
                          ? "This device · Current session"
                          : "No verified session on this device"}
                    </p>
                  </div>
                  {sessionStatus === "verified" && (
                    <span className="rounded-full bg-success/10 px-2 py-1 text-[10px] text-success">
                      Active
                    </span>
                  )}
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Only this device can be displayed. You can still sign out of every device below.
                  Other devices may stay active until their current access expires.
                </p>
              </div>
              <form
                onSubmit={handlePasswordChange}
                className="space-y-3 border-t border-border pt-5"
              >
                <h3 className="text-sm font-medium">Change password</h3>
                <p className="text-xs text-muted-foreground">
                  For accounts with an email password.
                </p>
                <label className="block text-xs text-muted-foreground">
                  Current password
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs text-muted-foreground">
                    New password
                    <input
                      type="password"
                      autoComplete="new-password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                    />
                  </label>
                  <label className="block text-xs text-muted-foreground">
                    Confirm new password
                    <input
                      type="password"
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                    />
                  </label>
                </div>
                <Button size="sm" type="submit" disabled={!user.signedIn || changingPassword}>
                  {changingPassword ? "Updating…" : "Update password"}
                </Button>
              </form>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <div>
                  <h3 className="text-sm font-medium">Sign out everywhere</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    End your sessions across all devices.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!user.signedIn || signingOut}
                  onClick={() => void handleSignOut("global")}
                >
                  <LogOut className="size-3.5" />
                  Sign out of all devices
                </Button>
              </div>
            </div>
          )}
          {section === "account" && (
            <div className="mx-auto max-w-2xl space-y-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-medium text-foreground">Profile photo</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    PNG, JPEG, or WebP. Up to 5 MB. Private to your account.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      className="size-14 rounded-full border border-border-strong object-cover"
                    />
                  ) : (
                    <span className="flex size-14 items-center justify-center rounded-full border border-border-strong bg-elevated text-lg font-semibold text-foreground">
                      {user.initials}
                    </span>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatar}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload className="size-3.5" />
                    {uploading ? "Uploading…" : "Change photo"}
                  </Button>
                </div>
              </div>

              <div className="grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
                <label className="block text-xs font-medium text-foreground">
                  Full name
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-2 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-foreground focus:border-border-strong focus:outline-hidden"
                  />
                </label>
                <label className="block text-xs font-medium text-foreground">
                  Email address
                  <input
                    value={user.email}
                    readOnly
                    aria-label="Email address"
                    className="mt-2 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-normal text-muted-foreground focus:outline-hidden"
                  />
                </label>
              </div>
              <div className="flex justify-end">
                <Button size="sm" onClick={handleSaveName} disabled={saving || !name.trim()}>
                  {saving ? "Saving…" : "Save profile"}
                </Button>
              </div>

              <div className="flex flex-col gap-4 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-primary-soft">
                    <Coins className="size-4" strokeWidth={1.7} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Creator Coin balance</p>
                    <p className="mt-0.5 text-xl font-semibold tracking-tight text-foreground">
                      {creatorCoins}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={openPlan}>
                  Your plan & credits
                </Button>
              </div>
            </div>
          )}

          {section === "billing" && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {currentPlan.name} is your current plan
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Paid subscriptions are shown for comparison and are not available yet.
                  </p>
                </div>
                <Link
                  to="/plan"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-soft"
                >
                  Billing & receipts <ChevronRight className="size-3.5" />
                </Link>
              </div>
              <PlanComparison compact />
            </div>
          )}

          {section === "preferences" && (
            <div className="mx-auto max-w-2xl space-y-6">
              <div>
                <h3 className="text-sm font-medium text-foreground">Default starting mode</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Choose the tool Vidora opens with on the home screen.
                </p>
                <SegmentedControl<CreationMode>
                  className="mt-3 max-w-full overflow-x-auto"
                  value={assistantPrefs.defaultMode}
                  onChange={(defaultMode) =>
                    void updatePreference({ defaultMode }, `Default mode set to ${defaultMode}`)
                  }
                  options={[
                    { value: "assistant", label: "Assistant" },
                    { value: "image", label: "Image" },
                    { value: "video", label: "Video" },
                    { value: "voice", label: "Voice" },
                  ]}
                />
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="text-sm font-medium text-foreground">Assistant writing tone</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Set the default style for drafted responses.
                </p>
                <SegmentedControl<AssistantPreferences["tone"]>
                  className="mt-3"
                  value={assistantPrefs.tone}
                  onChange={(tone) => void updatePreference({ tone }, `Tone set to ${tone}`)}
                  options={[
                    { value: "balanced", label: "Balanced" },
                    { value: "concise", label: "Concise" },
                    { value: "editorial", label: "Editorial" },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between gap-5 rounded-xl border border-border bg-background p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Auto-save creations to Assets
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Keep generated images, clips, and audio organized automatically.
                  </p>
                </div>
                <Switch
                  checked={assistantPrefs.autoSaveAssets}
                  onCheckedChange={(autoSaveAssets) =>
                    void updatePreference({ autoSaveAssets }, "Asset preference updated")
                  }
                />
              </div>
            </div>
          )}

          {section === "notifications" && (
            <div className="mx-auto max-w-2xl">
              <div className="rounded-xl border border-border bg-background p-5">
                <div className="flex items-start gap-3">
                  <Bell className="mt-0.5 size-5 text-primary-soft" strokeWidth={1.7} />
                  <div>
                    <h3 className="text-sm font-medium text-foreground">
                      {unreadCount} unread updates
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Review completed generations, billing updates, and workspace announcements in
                      one place.
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  Select the bell in the top bar to review updates without leaving your current
                  page.
                </p>
              </div>
            </div>
          )}

          {section === "privacy" && (
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="rounded-xl border border-border bg-background p-5">
                <LockKeyhole className="size-5 text-primary-soft" strokeWidth={1.7} />
                <h3 className="mt-4 text-sm font-medium text-foreground">
                  Your creative work stays yours
                </h3>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  Your profile details and avatar are protected by account-level access rules.
                  Creative drafts remain stored in this browser so your existing workspace is not
                  interrupted.
                </p>
              </div>
              <div className="flex flex-col gap-4 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-medium text-foreground">Sign out of Vidora</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    End the current account session on this device.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleSignOut()}
                  disabled={signingOut || !user.signedIn}
                >
                  <LogOut className="size-3.5" /> Sign out
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3 lg:hidden">
        <span className="truncate text-xs text-muted-foreground">
          {user.email || "Not signed in"}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={!user.signedIn || signingOut}
          onClick={() => void handleSignOut()}
        >
          <LogOut className="size-3.5" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
