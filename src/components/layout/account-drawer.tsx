import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SettingsPanel } from "@/components/account/settings-panel";

export { CreatorCoinsDialog } from "@/components/layout/creator-coins-dialog";

export function AccountDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="flex h-[min(780px,calc(100dvh-1.5rem))] w-[calc(100%-1.5rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl border-border bg-popover p-0 shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Vidora settings</DialogTitle>
          <DialogDescription>
            Manage your profile, plan, preferences, notifications, and privacy.
          </DialogDescription>
        </DialogHeader>
        <SettingsPanel onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
