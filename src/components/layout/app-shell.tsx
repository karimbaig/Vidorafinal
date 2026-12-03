import * as React from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  AudioWaveform,
  Aperture,
  ChevronDown,
  ChevronRight,
  Compass,
  Film,
  Coins,
  LayoutGrid,
  Menu,
  Orbit,
  PanelLeftClose,
  PanelLeftOpen,
  PanelsTopLeft,
  Search,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { VidoraMark, VidoraWordmark } from "@/components/vidora/brand-mark";
import { AccountDrawer } from "@/components/layout/account-drawer";
import { VidoraGuide } from "@/components/guide/vidora-guide";
import { NotificationsPopover } from "@/components/layout/notifications-popover";
import { useVidora, type VidoraUser } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const PRIMARY_NAV = [
  { label: "Assistant", to: "/" as const, icon: Orbit },
  { label: "Work", to: "/work" as const, icon: LayoutGrid },
  { label: "Assets", to: "/assets" as const, icon: PanelsTopLeft },
];

const STUDIO_NAV = [
  { label: "Voice Studio", to: "/voice" as const, icon: AudioWaveform },
  { label: "Image Studio", to: "/image" as const, icon: Aperture },
  { label: "Video Studio", to: "/video" as const, icon: Film },
];

const MOBILE_TABS = [
  { label: "Assistant", to: "/" as const, icon: Orbit },
  { label: "Work", to: "/work" as const, icon: LayoutGrid },
  { label: "Assets", to: "/assets" as const, icon: PanelsTopLeft },
];

function UserAvatar({ user, className }: { user: VidoraUser; className?: string }) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt=""
        className={cn("rounded-full border border-border-strong object-cover", className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-full border border-border-strong bg-elevated font-semibold text-foreground",
        className,
      )}
    >
      {user.initials}
    </span>
  );
}

function routeTitle(pathname: string): string {
  if (pathname === "/" || pathname.startsWith("/chat/")) return "Assistant";
  if (pathname.startsWith("/work")) return "Work";
  if (pathname.startsWith("/voice")) return "Voice Studio";
  if (pathname.startsWith("/image")) return "Image Studio";
  if (pathname.startsWith("/video")) return "Video Studio";
  if (pathname.startsWith("/assets")) return "Assets";
  if (pathname.startsWith("/plan")) return "Manage Plan";
  if (pathname.startsWith("/support")) return "Help & Support";
  if (pathname.startsWith("/notifications")) return "Notifications";
  if (pathname.startsWith("/account")) return "My Vidora";
  return "Vidora";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { threads, creatorCoins, user, deleteThread } = useVidora();

  const [collapsed, setCollapsed] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [accountOpen, setAccountOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [guideOpen, setGuideOpen] = React.useState(false);

  if (["/auth", "/reset-password", "/auth/callback"].includes(pathname)) {
    return <>{children}</>;
  }

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/" || pathname.startsWith("/chat/");
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const openAccount = () => setAccountOpen(true);

  const handleDeleteThread = (id: string) => {
    deleteThread(id);
    if (pathname === `/chat/${id}`) {
      navigate({ to: "/" });
    }
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex min-h-dvh w-full bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            "hidden md:flex md:flex-col md:shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200",
            collapsed ? "w-16" : "w-64",
          )}
        >
          <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-3">
            <Link to="/" className="flex items-center gap-2.5 overflow-hidden px-1">
              <VidoraWordmark compact={collapsed} />
            </Link>
            {!collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
              >
                <PanelLeftClose className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-1 flex-col overflow-hidden p-2.5">
            {collapsed && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => setCollapsed(false)}
                    aria-label="Expand sidebar"
                    className="mb-2 flex size-10 items-center justify-center self-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
                  >
                    <PanelLeftOpen className="size-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Expand sidebar</TooltipContent>
              </Tooltip>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/"
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border border-border bg-elevated px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong",
                    collapsed && "justify-center px-0 size-10 self-center",
                  )}
                >
                  <SquarePen className="size-4 shrink-0 text-primary-soft" strokeWidth={1.7} />
                  {!collapsed && <span>New Chat</span>}
                </Link>
              </TooltipTrigger>
              {collapsed && <TooltipContent side="right">New Chat</TooltipContent>}
            </Tooltip>

            <nav className="mt-4 space-y-0.5" aria-label="Main navigation">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.to);
                return (
                  <Tooltip key={item.to}>
                    <TooltipTrigger asChild>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                          collapsed && "justify-center px-0 size-10 mx-auto",
                          active
                            ? "bg-sidebar-accent font-medium text-foreground"
                            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                        )}
                      >
                        <Icon className={cn("size-4 shrink-0", active && "text-primary-soft")} />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    </TooltipTrigger>
                    {collapsed && <TooltipContent side="right">{item.label}</TooltipContent>}
                  </Tooltip>
                );
              })}
            </nav>

            {!collapsed && (
              <div className="mt-4 border-t border-sidebar-border pt-3">
                <p className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Studios
                </p>
                <div className="space-y-0.5">
                  {STUDIO_NAV.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm transition-colors",
                          active
                            ? "bg-sidebar-accent font-medium text-foreground"
                            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                        )}
                      >
                        <Icon className={cn("size-4 shrink-0", active && "text-primary-soft")} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {!collapsed && (
              <div className="mt-4 flex min-h-0 flex-1 flex-col border-t border-sidebar-border pt-3">
                <button
                  type="button"
                  onClick={() => setHistoryOpen((v) => !v)}
                  className="flex items-center justify-between px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <span>Conversations</span>
                  {historyOpen ? (
                    <ChevronDown className="size-3.5" />
                  ) : (
                    <ChevronRight className="size-3.5" />
                  )}
                </button>

                {historyOpen && (
                  <div className="mt-1.5 flex min-h-0 flex-1 flex-col">
                    <div className="relative px-1 pb-2">
                      <Search className="pointer-events-none absolute left-3.5 top-2.5 size-3.5 text-muted-foreground" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search conversations"
                        aria-label="Search conversations"
                        className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
                      />
                    </div>

                    <div className="flex-1 space-y-0.5 overflow-y-auto px-1 scrollbar-subtle">
                      {filteredThreads.length === 0 ? (
                        <p className="px-2 py-3 text-xs text-muted-foreground">
                          {searchQuery ? "No matching conversations." : "No conversations yet."}
                        </p>
                      ) : (
                        filteredThreads.map((thread) => {
                          const threadActive = pathname === `/chat/${thread.id}`;
                          return (
                            <div
                              key={thread.id}
                              className={cn(
                                "group flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors",
                                threadActive
                                  ? "bg-sidebar-accent text-foreground"
                                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                              )}
                            >
                              <Link
                                to="/chat/$threadId"
                                params={{ threadId: thread.id }}
                                className="min-w-0 flex-1 truncate"
                              >
                                {thread.title}
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteThread(thread.id)}
                                aria-label={`Delete ${thread.title}`}
                                className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-elevated hover:text-foreground group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar (Desktop minimal + Mobile native header) */}
          <header className="sticky top-0 z-30 grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 border-b border-border bg-background/95 px-2.5 backdrop-blur-xs md:px-6">
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground md:hidden cursor-pointer"
              >
                <Menu className="size-5" />
              </button>
              <Link to="/" className="flex shrink-0 items-center md:hidden">
                <VidoraMark className="size-6" />
              </Link>
              <span className="truncate text-sm font-medium text-foreground">
                {routeTitle(pathname)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                aria-label="Open Vidora Guide"
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/10 px-2 text-xs font-medium text-primary-soft transition-colors hover:bg-primary/20 cursor-pointer"
              >
                <Compass className="size-4" strokeWidth={1.7} />
                <span>Guide</span>
              </button>
              <NotificationsPopover />
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate({ to: "/plan" })}
                aria-label={`${creatorCoins} Creator Coins remaining`}
                className="shrink-0 gap-1.5 px-2 text-xs"
              >
                <Coins className="size-3.5 text-primary-soft" />
                <span>{creatorCoins}</span>
              </Button>
              <button
                type="button"
                onClick={openAccount}
                aria-label="Open My Vidora"
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border-strong bg-elevated text-xs font-semibold text-foreground transition-colors hover:border-primary cursor-pointer"
              >
                <UserAvatar user={user} className="size-8 text-xs" />
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">{children}</main>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-xs safe-bottom md:hidden"
        >
          <div className="grid h-16 grid-cols-3 items-center px-2">
            {MOBILE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = isActive(tab.to);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={cn(
                    "flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition-colors",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon className={cn("size-5", active && "text-primary-soft")} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Mobile Slide-Out Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-background/75 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative flex h-full w-[82vw] max-w-xs flex-col border-r border-border bg-sidebar">
              <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
                <VidoraWordmark />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-elevated hover:text-foreground cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-subtle">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg border border-border bg-elevated px-3 py-2.5 text-sm font-medium text-foreground"
                >
                  <SquarePen className="size-4 text-primary-soft" strokeWidth={1.7} />
                  <span>New Chat</span>
                </Link>

                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Studios
                  </p>
                  <div className="space-y-0.5">
                    {STUDIO_NAV.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-sidebar-accent"
                        >
                          <Icon className="size-4 text-muted-foreground" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-sidebar-border pt-3">
                  <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Conversations
                  </p>
                  <div className="relative pb-2">
                    <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search conversations"
                      className="h-9 w-full rounded-md border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
                    />
                  </div>
                  <div className="space-y-0.5">
                    {filteredThreads.length === 0 ? (
                      <p className="px-2 py-2 text-xs text-muted-foreground">
                        No conversations yet.
                      </p>
                    ) : (
                      filteredThreads.map((thread) => (
                        <div
                          key={thread.id}
                          className="flex items-center gap-1 rounded-md px-2 py-2 text-xs text-foreground hover:bg-sidebar-accent"
                        >
                          <Link
                            to="/chat/$threadId"
                            params={{ threadId: thread.id }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="min-w-0 flex-1 truncate"
                          >
                            {thread.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteThread(thread.id)}
                            aria-label={`Delete ${thread.title}`}
                            className="flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <AccountDrawer open={accountOpen} onClose={() => setAccountOpen(false)} />
        <VidoraGuide open={guideOpen} onOpenChange={setGuideOpen} />
      </div>
    </TooltipProvider>
  );
}
