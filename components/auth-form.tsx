"use client";

import Link from "next/link";
import { FormEvent, MouseEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type AuthMode = "sign-in" | "sign-up" | "forgot-password" | "reset-password";

type AuthFormProps = { mode: AuthMode; initialError?: string };

export function AuthForm({ mode, initialError }: AuthFormProps) {
  const router = useRouter();
  const signingUp = mode === "sign-up";
  const forgotMode = mode === "forgot-password";
  const resetMode = mode === "reset-password";
  const [message, setMessage] = useState(initialError ?? "");
  const [error, setError] = useState(Boolean(initialError));
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [checkingLink, setCheckingLink] = useState(resetMode);
  const [linkValid, setLinkValid] = useState(!resetMode);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [leaving, setLeaving] = useState(false);

  function fadeToPath(destination: string, replace = false) {
    setLeaving(true);
    window.setTimeout(() => {
      if (replace) {
        router.replace(destination, { scroll: true });
      } else {
        router.push(destination, { scroll: true });
      }
      router.refresh();
    }, 180);
  }

  function switchMode(event: MouseEvent<HTMLAnchorElement>, destination?: string) {
    event.preventDefault();
    if (busy || leaving) return;
    fadeToPath(destination ?? (signingUp ? "/sign-in" : "/sign-up"));
  }

  function getReturnPath() {
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    return requestedPath && requestedPath.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/dashboard";
  }

  // A reset link lands here with either a server-exchanged session (via
  // /auth/callback) or a `?code=` the browser client still has to swap.
  useEffect(() => {
    if (!resetMode) return;
    let cancelled = false;

    (async () => {
      try {
        const supabase = createClient();
        const code = new URLSearchParams(window.location.search).get("code");
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
          window.history.replaceState({}, "", window.location.pathname);
        }
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        setCheckingLink(false);
        setLinkValid(Boolean(data.session));
        if (!data.session) {
          setError(true);
          setMessage("This reset link has expired or was already used. Request a fresh one below.");
        }
      } catch (linkError) {
        if (cancelled) return;
        setCheckingLink(false);
        setLinkValid(false);
        setError(true);
        setMessage(
          linkError instanceof Error
            ? linkError.message
            : "We could not read that reset link. Request a new one below.",
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resetMode]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError(false);
    const form = new FormData(event.currentTarget);
    const submittedEmail = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirm") || "");
    const name = String(form.get("name") || "").trim();

    try {
      const supabase = createClient();
      const returnPath = getReturnPath();

      if (forgotMode) {
        const { error: recoverError } = await supabase.auth.resetPasswordForEmail(submittedEmail, {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
        });
        if (recoverError) throw recoverError;
        setSent(true);
        setMessage("Check your inbox — a link to set a new password is on its way.");
        return;
      }

      if (resetMode) {
        if (password.length < 8) throw new Error("Use at least 8 characters for the new password.");
        if (password !== confirmation) throw new Error("The two passwords do not match.");
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage("Password updated. Opening your studio…");
        fadeToPath("/dashboard", true);
        return;
      }

      if (signingUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: submittedEmail,
          password,
          options: {
            data: { display_name: name, full_name: name },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnPath)}`,
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          fadeToPath(returnPath, true);
          return;
        }
        setMessage(
          "Your account was created, but email confirmation is still enabled. Turn off Confirm email in Supabase to sign in without a confirmation link.",
        );
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: submittedEmail,
          password,
        });
        if (signInError) throw signInError;
        fadeToPath(returnPath, true);
      }
    } catch (submitError) {
      setError(true);
      setMessage(
        submitError instanceof Error ? submitError.message : "Your account could not be updated.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function continueWithGoogle() {
    setBusy(true);
    setLeaving(true);
    setMessage("");
    setError(false);
    try {
      const returnPath = getReturnPath();
      const { error: oauthError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnPath)}`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (oauthError) {
      setError(true);
      setMessage(
        oauthError instanceof Error
          ? oauthError.message
          : "Google sign-in could not be started.",
      );
      setLeaving(false);
      setBusy(false);
    }
  }

  const eyebrow = signingUp
    ? "Create your account"
    : forgotMode
      ? "Reset your password"
      : resetMode
        ? "Choose a new password"
        : "Welcome back";

  const heading = signingUp
    ? "Join Quire"
    : forgotMode
      ? "Forgot your password?"
      : resetMode
        ? "Set a new password"
        : "Sign in to Quire";

  const lede = signingUp
    ? "Your account gives you a place to share and manage your stories."
    : forgotMode
      ? "Enter the email you signed up with and we'll send you a link to set a new one."
      : resetMode
        ? "Pick something you'll remember — at least 8 characters."
        : "Use your email and password to open your writer studio.";

  const submitLabel = signingUp
    ? "Create account"
    : forgotMode
      ? "Send reset link"
      : resetMode
        ? "Update password"
        : "Sign in";

  return (
    <div className={`app-shell auth-page${leaving ? " is-leaving" : ""}`}>
      <SiteHeader authMode={signingUp ? "sign-up" : "sign-in"} />
      <main className="auth-page-shell">
        <div className="auth-layout">
          <section className="auth-card" aria-labelledby="auth-title">
            <p className="eyebrow">{eyebrow}</p>
            <h1 id="auth-title">{heading}</h1>
            <p className="auth-lede">{lede}</p>

            {sent ? (
              <div className="auth-confirmation" role="status">
                <p>
                  If an account exists for that address, the reset link is on its way. It expires in
                  an hour, and you can only use it once.
                </p>
                <button
                  className="publish-button auth-submit"
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage("");
                    setError(false);
                  }}
                >
                  Use a different email
                </button>
              </div>
            ) : resetMode && checkingLink ? (
              <p className="form-message" role="status">
                Checking your reset link…
              </p>
            ) : (
              <form onSubmit={submit}>
                {signingUp ? (
                  <label>
                    Name
                    <input
                      required
                      name="name"
                      autoComplete="name"
                      maxLength={80}
                      placeholder="Your name"
                    />
                  </label>
                ) : null}

                {!(resetMode && !linkValid) ? (
                  <label>
                    Email
                    <input
                      required
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                ) : null}

                {!forgotMode && !(resetMode && !linkValid) ? (
                  <label>
                    {resetMode ? "New password" : "Password"}
                    <div className="password-field">
                      <input
                        required
                        minLength={8}
                        maxLength={72}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete={signingUp || resetMode ? "new-password" : "current-password"}
                        placeholder={
                          signingUp || resetMode ? "At least 8 characters" : "Your password"
                        }
                      />
                      <button
                        className="password-toggle"
                        type="button"
                        onClick={() => setShowPassword((show) => !show)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </label>
                ) : null}

                {resetMode && linkValid ? (
                  <label>
                    Confirm new password
                    <div className="password-field">
                      <input
                        required
                        minLength={8}
                        maxLength={72}
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        name="confirm"
                        autoComplete="new-password"
                        placeholder="Type it once more"
                      />
                    </div>
                  </label>
                ) : null}

                {mode === "sign-in" ? (
                  <Link className="forgot-password-link" href="/forgot-password">
                    Forgot password?
                  </Link>
                ) : null}

                <p
                  className={`form-message${error ? " error" : ""}`}
                  role={error ? "alert" : "status"}
                >
                  {message}
                </p>

                <button
                  className="publish-button auth-submit"
                  type="submit"
                  disabled={busy || (resetMode && !linkValid)}
                >
                  {busy ? "Please wait…" : submitLabel}
                  {!busy ? <span aria-hidden="true">↗</span> : null}
                </button>

                {resetMode && !linkValid ? (
                  <p className="auth-switch">
                    Need a new link?{" "}
                    <Link
                      href="/forgot-password"
                      onClick={(event) => switchMode(event, "/forgot-password")}
                    >
                      Request one here
                    </Link>
                  </p>
                ) : null}
              </form>
            )}

            {forgotMode || resetMode ? null : (
              <>
                <div className="auth-divider">
                  <span>or</span>
                </div>
                <button
                  className="google-button"
                  type="button"
                  onClick={() => void continueWithGoogle()}
                  disabled={busy}
                >
                  <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-2 4.7-4.2 6.1v5.1h6.8c4-3.7 6-8.8 6-14.9Z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.8-5.1c-1.8 1.2-4 1.9-6.7 1.9-5.2 0-9.6-3.5-11.2-8.2H5.8v5.2C9.2 39.6 16 44 24 44Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.8a20 20 0 0 0 0 18l7-5.2Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4 16 4 9.2 8.4 5.8 14.2l7 5.2C14.4 15.5 18.8 12 24 12Z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </>
            )}

            <p className="auth-switch">
              {forgotMode || resetMode ? (
                <>
                  Remembered it?{" "}
                  <Link href="/sign-in" onClick={(event) => switchMode(event, "/sign-in")}>
                    Sign in
                  </Link>
                </>
              ) : signingUp ? (
                <>
                  Already have an account?{" "}
                  <Link href="/sign-in" onClick={switchMode}>
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New to Quire?{" "}
                  <Link href="/sign-up" onClick={switchMode}>
                    Create an account
                  </Link>
                </>
              )}
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
