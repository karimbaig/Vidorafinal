import * as React from "react";
import { Check, Coins } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useVidora } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

const COIN_PACKS = [
  { coins: 100, price: "$15", label: "Starter Pack" },
  { coins: 300, price: "$39", label: "Studio Pack" },
  { coins: 750, price: "$89", label: "Production Pack" },
];

export function CreatorCoinsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { addCreatorCoins, creatorCoins } = useVidora();
  const [selected, setSelected] = React.useState(300);

  const handleAdd = () => {
    addCreatorCoins(selected);
    toast.success(`Added ${selected} Creator Coins (demo simulation)`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-border bg-popover sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Get more Creator Coins</DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
            Your balance is {creatorCoins} Creator Coins. Choose a pack to preview the top-up flow;
            no payment is taken.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 py-2">
          {COIN_PACKS.map((pack) => {
            const isSelected = selected === pack.coins;
            return (
              <button
                key={pack.coins}
                type="button"
                onClick={() => setSelected(pack.coins)}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer",
                  isSelected
                    ? "border-primary-soft/60 bg-elevated"
                    : "border-border bg-background hover:border-border-strong",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-lg",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface text-primary-soft",
                    )}
                  >
                    {isSelected ? (
                      <Check className="size-4" />
                    ) : (
                      <Coins className="size-4" strokeWidth={1.7} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {pack.coins} Creator Coins
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{pack.label}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-foreground">{pack.price}</span>
              </button>
            );
          })}
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleAdd}>Preview {selected}-Coin top-up</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
