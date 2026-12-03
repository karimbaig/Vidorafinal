import * as React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VidoraWordmark } from "@/components/vidora/brand-mark";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — Vidora" },
      { name: "description", content: "Choose a new password for your Vidora account." },
      { property: "og:title", content: "Reset Password — Vidora" },
      { property: "og:description", content: "Choose a new password for your Vidora account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = React.useState("");
  const [confirmation, setConfirmation] = React.useState("");
  const [recovery, setRecovery] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [complete, setComplete] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const hash = window.location.hash;
    setRecovery(new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery");
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!recovery) {
      setError(
        "This reset link is invalid or incomplete. Request a new link from the sign-in page.",
      );
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setPending(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setComplete(true);
    toast.success("Your password has been updated");
  };

  return (
    <main className="flex min-h-dvh flex-col bg-background px-5 py-5">
      <VidoraWordmark />
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
        {complete ? (
          <div className="text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-border bg-surface text-success">
              <Check className="size-6" />
            </div>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
              Password updated
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Your new password is ready. Continue to your Vidora workspace.
            </p>
            <Button className="mt-7 w-full" onClick={() => navigate({ to: "/" })}>
              Continue to Vidora
            </Button>
          </div>
        ) : (
          <>
            <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-surface text-primary-soft">
              <KeyRound className="size-5" strokeWidth={1.6} />
            </div>
            <h1 className="mt-6 text-3xl font-semibold tracking-[-0.035em] text-foreground">
              Choose a new password
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Use at least 8 characters and avoid a password you use elsewhere.
            </p>
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <label className="block text-xs font-medium text-foreground">
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm font-normal text-foreground focus:border-border-strong focus:outline-hidden"
                />
              </label>
              <label className="block text-xs font-medium text-foreground">
                Confirm new password
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm font-normal text-foreground focus:border-border-strong focus:outline-hidden"
                />
              </label>
              {!recovery && (
                <p className="rounded-lg border border-border bg-surface px-3 py-2.5 text-xs leading-5 text-muted-foreground">
                  Open this page from the password-reset link in your email.
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs leading-5 text-destructive"
                >
                  {error}
                </p>
              )}
              <Button
                type="submit"
                className="h-11 w-full rounded-xl"
                disabled={pending || !recovery}
              >
                {pending ? "Updating password…" : "Update password"}
              </Button>
            </form>
          </>
        )}
        <Link
          to="/auth"
          className="mx-auto mt-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to sign in
        </Link>
      </div>
    </main>
  );
}
