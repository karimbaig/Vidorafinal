import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { VidoraMark } from "@/components/vidora/brand-mark";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [
      { title: "Signing You In — Vidora" },
      { name: "description", content: "Completing your secure Vidora sign-in." },
      { property: "og:title", content: "Signing You In — Vidora" },
      { property: "og:description", content: "Completing your secure Vidora sign-in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const [timedOut, setTimedOut] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    let attempts = 0;
    let timer: number | undefined;
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session) {
        navigate({ to: "/", replace: true });
        return;
      }
      attempts += 1;
      if (attempts >= 12) {
        setTimedOut(true);
        return;
      }
      timer = window.setTimeout(check, 300);
    };
    void check();
    return () => {
      active = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [navigate]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-5 text-center">
      <VidoraMark className="size-11" />
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
        {timedOut ? "We couldn’t complete sign-in" : "Opening your workspace"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {timedOut ? "Return to sign-in and try again." : "Your secure session is being confirmed."}
      </p>
      {timedOut && (
        <button
          type="button"
          onClick={() => navigate({ to: "/auth", replace: true })}
          className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground cursor-pointer"
        >
          Back to sign in
        </button>
      )}
    </main>
  );
}
