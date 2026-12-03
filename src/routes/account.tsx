import { createFileRoute } from "@tanstack/react-router";
import { SettingsPanel } from "@/components/account/settings-panel";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Settings — Vidora" },
      {
        name: "description",
        content:
          "Manage your Vidora profile, plan, Creator Coins, assistant preferences, and privacy.",
      },
      { property: "og:title", content: "Settings — Vidora" },
      {
        property: "og:description",
        content:
          "Manage your Vidora profile, plan, Creator Coins, assistant preferences, and privacy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 px-3 py-4 md:px-8 md:py-8">
      <div className="flex min-h-[700px] w-full overflow-hidden rounded-2xl border border-border bg-popover">
        <SettingsPanel />
      </div>
    </div>
  );
}
