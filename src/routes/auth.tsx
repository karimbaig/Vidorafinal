import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Mail, MailCheck } from "lucide-react";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { Button } from "@/components/ui/button";
import { VidoraWordmark } from "@/components/vidora/brand-mark";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import appleLogo from "@/assets/apple-sign-in-black.svg.asset.json";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Welcome to Vidora" },
      {
        name: "description",
        content: "Sign in or create your Vidora creative workspace with Google, Apple, or email.",
      },
      { property: "og:title", content: "Welcome to Vidora" },
      {
        property: "og:description",
        content: "Sign in or create your Vidora creative workspace with Google, Apple, or email.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type AuthView = "signin" | "signup" | "forgot";
type Provider = "google" | "apple";

function GoogleLogo() {
  return (
    <svg
      aria-hidden="true"
      className="size-[18px] shrink-0"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [view, setView] = React.useState<AuthView>("signin");
  const [emailMode, setEmailMode] = React.useState(false);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [accepted, setAccepted] = React.useState(false);
  const [pending, setPending] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  const resetMessages = () => {
    setError(null);
    setNotice(null);
  };

  const switchView = (next: AuthView) => {
    setView(next);
    setEmailMode(next !== "forgot");
    resetMessages();
  };

  const handleOAuth = async (provider: Provider) => {
    resetMessages();
    setPending(provider);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth/callback`,
        ...(provider === "google" ? { extraParams: { prompt: "select_account" } } : {}),
      });
      if (result.error) {
        setError(result.error.message);
        setPending(null);
        return;
      }
      if (result.redirected) return;
      navigate({ to: "/" });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : `Unable to continue with ${provider === "google" ? "Google" : "Apple"}.`,
      );
      setPending(null);
    }
  };

  const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleEmailSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    resetMessages();
    if (!validEmail(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (view !== "forgot" && password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (view === "signup" && !name.trim()) {
      setError("Enter your full name.");
      return;
    }
    if (view === "signup" && !accepted) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    setPending("email");
    try {
      if (view === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setNotice(
          `We sent a password-reset link to ${email.trim()}. Check your inbox and spam folder.`,
        );
      } else if (view === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setNotice(
            `Your account is ready to be confirmed. We sent a confirmation link to ${email.trim()}.`,
          );
        } else {
          navigate({ to: "/" });
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        navigate({ to: "/" });
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not complete that request. Please try again.",
      );
    } finally {
      setPending(null);
    }
  };

  const title =
    view === "forgot"
      ? "Reset your password"
      : view === "signup"
        ? "Create your workspace"
        : "Welcome back";
  const subtitle =
    view === "forgot"
      ? "We’ll email you a secure reset link."
      : view === "signup"
        ? "Start creating with Vidora in a few minutes."
        : "Sign in to continue to your creative workspace.";

  return (
    <div className="flex min-h-dvh bg-background">
      <AuthShowcase />
      <main className="flex min-w-0 flex-1 flex-col px-5 py-5 sm:px-10 lg:px-12">
        <div className="flex items-center justify-end">
          {view !== "forgot" && (
            <button
              type="button"
              onClick={() => switchView(view === "signin" ? "signup" : "signin")}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              {view === "signin"
                ? "New to Vidora? Create account"
                : "Already have an account? Sign in"}
            </button>
          )}
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8 sm:py-10">
          {notice ? (
            <div className="text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-border bg-surface text-primary-soft">
                <MailCheck className="size-6" strokeWidth={1.5} />
              </div>
              <h2 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
                Check your email
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{notice}</p>
              <Button
                variant="outline"
                className="mt-7 w-full"
                onClick={() => {
                  setNotice(null);
                  switchView("signin");
                }}
              >
                <ArrowLeft className="size-4" /> Back to sign in
              </Button>
            </div>
          ) : (
            <>
              <div>
                <VidoraWordmark className="h-11 w-[134px]" />
                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] text-foreground">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</p>
              </div>

              {view !== "forgot" && (
                <div className="mt-8 space-y-3">
                  <button
                    type="button"
                    onClick={() => void handleOAuth("google")}
                    disabled={pending !== null}
                    className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#8E918F] bg-[#131314] px-3 text-sm font-medium text-[#E3E3E3] transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer"
                  >
                    <GoogleLogo />
                    {pending === "google" ? "Connecting to Google…" : "Continue with Google"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleOAuth("apple")}
                    disabled={pending !== null}
                    className="flex h-11 w-full items-center justify-center gap-1 rounded-xl bg-[#FFFFFF] pr-6 text-[18px] font-medium text-[#000000] transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer"
                  >
                    <img src={appleLogo.url} alt="" aria-hidden="true" className="h-11 w-auto" />
                    {pending === "apple" ? "Connecting…" : "Continue with Apple"}
                  </button>
                </div>
              )}

              {!emailMode && view !== "forgot" ? (
                <>
                  <div className="my-6 flex items-center gap-3">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-[11px] text-muted-foreground">or</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-11 w-full rounded-xl"
                    onClick={() => setEmailMode(true)}
                  >
                    <Mail className="size-4" /> Continue with email{" "}
                    <ArrowRight className="ml-auto size-4" />
                  </Button>
                </>
              ) : (
                <form onSubmit={handleEmailSubmit} className="mt-7 space-y-4">
                  {view === "signup" && (
                    <label className="block text-xs font-medium text-foreground">
                      Full name
                      <input
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Your name"
                        className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm font-normal text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
                      />
                    </label>
                  )}
                  <label className="block text-xs font-medium text-foreground">
                    Email address
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@studio.com"
                      className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm font-normal text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
                    />
                  </label>
                  {view !== "forgot" && (
                    <label className="block text-xs font-medium text-foreground">
                      <span className="flex items-center justify-between">
                        Password
                        {view === "signin" && (
                          <button
                            type="button"
                            onClick={() => switchView("forgot")}
                            className="font-normal text-primary-soft hover:text-foreground cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </span>
                      <input
                        type="password"
                        autoComplete={view === "signup" ? "new-password" : "current-password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="At least 8 characters"
                        className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm font-normal text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
                      />
                    </label>
                  )}
                  {view === "signup" && (
                    <label className="flex items-start gap-2.5 text-xs leading-5 text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={accepted}
                        onChange={(event) => setAccepted(event.target.checked)}
                        className="mt-0.5 size-4 accent-current"
                      />
                      I agree to Vidora’s Terms of Service and Privacy Policy.
                    </label>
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
                    size="lg"
                    className="h-11 w-full rounded-xl"
                    disabled={pending !== null}
                  >
                    {pending === "email"
                      ? "Please wait…"
                      : view === "forgot"
                        ? "Send reset link"
                        : view === "signup"
                          ? "Create account"
                          : "Sign in"}
                    {pending !== "email" && <ArrowRight className="size-4" />}
                  </Button>
                  {view === "forgot" ? (
                    <button
                      type="button"
                      onClick={() => switchView("signin")}
                      className="mx-auto flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <ArrowLeft className="size-3.5" /> Back to sign in
                    </button>
                  ) : (
                    <p className="text-center text-xs text-muted-foreground">
                      {view === "signin" ? "New to Vidora?" : "Already have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => switchView(view === "signin" ? "signup" : "signin")}
                        className="font-medium text-foreground hover:underline cursor-pointer"
                      >
                        {view === "signin" ? "Create an account" : "Sign in"}
                      </button>
                    </p>
                  )}
                </form>
              )}

              {error && !emailMode && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs leading-5 text-destructive"
                >
                  {error}
                </p>
              )}
            </>
          )}
        </div>

        <p className="text-center text-[11px] leading-5 text-muted-foreground">
          Secure authentication · Private profiles · Your work stays yours
        </p>
      </main>
    </div>
  );
}
