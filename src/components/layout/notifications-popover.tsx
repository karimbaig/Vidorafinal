import * as React from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useVidora } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

export function NotificationsPopover() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useVidora();
  const [filter, setFilter] = React.useState<"all" | "unread">("all");
  const visible = filter === "unread" ? notifications.filter((item) => !item.read) : notifications;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
          className="relative flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground cursor-pointer"
        >
          <Bell className="size-4.5" strokeWidth={1.7} />
          {unreadCount > 0 && (
            <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className="w-[min(380px,calc(100vw-24px))] rounded-xl border-border bg-popover p-0 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {unreadCount ? `${unreadCount} unread updates` : "You’re all caught up"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                markAllNotificationsRead();
                toast.success("All notifications marked as read");
              }}
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </Button>
          )}
        </div>
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <div className="flex gap-1">
            {(["all", "unread"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[11px] font-medium capitalize cursor-pointer",
                  filter === item
                    ? "bg-elevated text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item}
              </button>
            ))}
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearNotifications();
                toast("Notifications cleared");
              }}
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <Trash2 className="size-3" />
              Clear
            </button>
          )}
        </div>
        <div className="max-h-[min(420px,60dvh)] overflow-y-auto scrollbar-subtle">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <Bell className="size-5 text-muted-foreground" strokeWidth={1.5} />
              <p className="mt-3 text-xs font-medium text-foreground">
                {filter === "unread" ? "No unread updates" : "No notifications yet"}
              </p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                Finished creations and account updates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {visible.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-elevated/50 cursor-pointer",
                    !item.read && "bg-elevated/25",
                  )}
                >
                  <span
                    className={cn(
                      "mt-1.5 size-1.5 shrink-0 rounded-full",
                      item.read ? "bg-border-strong" : "bg-primary",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-xs font-medium leading-5 text-foreground">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {item.createdAt}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-5 text-muted-foreground">
                      {item.body}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
