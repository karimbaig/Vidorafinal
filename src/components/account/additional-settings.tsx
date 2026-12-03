import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Download, ExternalLink, HelpCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useVidora } from "@/lib/vidora-store";
import { toast } from "sonner";

export type AdditionalSection = "accessibility" | "data" | "connections" | "help";
export function AdditionalSettings({
  section,
  onClose,
}: {
  section: AdditionalSection;
  onClose?: (() => void) | undefined;
}) {
  const { threads, assets, voices, user } = useVidora();
  const [reduceMotion, setReduceMotion] = React.useState(false);
  const [largeText, setLargeText] = React.useState(false);
  React.useEffect(() => {
    setReduceMotion(localStorage.getItem("vidora_reduce_motion") === "true");
    setLargeText(localStorage.getItem("vidora_large_text") === "true");
  }, []);
  const update = (key: string, value: boolean) => {
    localStorage.setItem(`vidora_${key}`, String(value));
    document.documentElement.setAttribute(`data-${key.replaceAll("_", "-")}`, String(value));
  };
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ profile: { name: user.name }, threads, assets, voices }, null, 2)],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "vidora-workspace.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Workspace export downloaded");
  };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {section === "accessibility" && (
        <>
          <div className="flex items-center justify-between gap-5 border-b border-border pb-5">
            <div>
              <h3 className="text-sm font-medium">Reduce motion</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Keep animations still on this browser.
              </p>
            </div>
            <Switch
              aria-label="Reduce motion"
              checked={reduceMotion}
              onCheckedChange={(value) => {
                setReduceMotion(value);
                update("reduce_motion", value);
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-5">
            <div>
              <h3 className="text-sm font-medium">Larger text</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Increase reading size on this browser.
              </p>
            </div>
            <Switch
              aria-label="Larger text"
              checked={largeText}
              onCheckedChange={(value) => {
                setLargeText(value);
                update("large_text", value);
              }}
            />
          </div>
        </>
      )}
      {section === "data" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
            <div>
              <h3 className="text-sm font-medium">Export your workspace</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Conversations, voice profiles, and saved asset details.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={exportData}>
              <Download className="size-4" />
              Export data
            </Button>
          </div>
          <div>
            <h3 className="text-sm font-medium">Manage saved content</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to="/work" onClick={onClose}>
                  Conversations
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/assets" onClick={onClose}>
                  Assets
                </Link>
              </Button>
            </div>
          </div>
          <div className="border-t border-border pt-5">
            <h3 className="text-sm font-medium text-destructive">Delete account</h3>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Account deletion is not available here yet. Contact support to discuss your account.
            </p>
            <Button variant="outline" size="sm" className="mt-3" asChild>
              <Link to="/support" onClick={onClose}>
                Contact support
              </Link>
            </Button>
          </div>
        </>
      )}
      {section === "connections" && (
        <>
          <ShieldCheck className="size-6 text-primary-soft" />
          <h3 className="text-sm font-medium">Connected apps</h3>
          <p className="text-xs leading-6 text-muted-foreground">
            No connected-app list is available from your current account service. Google and Apple
            sign-in are managed on the sign-in page.
          </p>
          <Button variant="outline" size="sm" disabled>
            <ExternalLink className="size-4" />
            Connect an app
          </Button>
        </>
      )}
      {section === "help" && (
        <>
          <HelpCircle className="size-6 text-primary-soft" />
          <h3 className="text-sm font-medium">Help & about Vidora</h3>
          <p className="text-xs leading-6 text-muted-foreground">
            Get help with your account, creative tools, and billing.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/support" onClick={onClose}>
                Contact support
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/plan" onClick={onClose}>
                Plans & billing
              </Link>
            </Button>
          </div>
          <p className="border-t border-border pt-4 text-xs text-muted-foreground">
            Vidora · Creative workspace
          </p>
        </>
      )}
    </div>
  );
}
