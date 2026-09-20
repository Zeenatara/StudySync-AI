import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout, Field } from "@/components/AuthLayout";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — StudySync" },
      { name: "description", content: "Sign in to your StudySync study rooms and dashboard." },
      { property: "og:title", content: "Sign in — StudySync" },
      { property: "og:description", content: "Sign in to your StudySync study rooms." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setError(error.message);
    else navigate({ to: "/dashboard" });
  };

  const resetPassword = async () => {
    setError(null);
    if (!email) {
      setError("Enter your email first, then tap Forgot password?");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) setError(error.message);
    else setNotice("Password reset link sent. Check your inbox.");
  };

  const google = async () => {
    setError(null);
    try {
      await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to rejoin your rooms and pick up where your group stopped."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-medium text-secondary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={signIn}>
        <Field
          label="Email"
          type="email"
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="flex items-center justify-between text-[13px]">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input type="checkbox" defaultChecked className="accent-primary" /> Remember me
          </label>
          <button type="button" onClick={resetPassword} className="text-secondary hover:underline">
            Forgot password?
          </button>
        </div>
        {error && <p className="text-[13px] text-danger">{error}</p>}
        {notice && <p className="text-[13px] text-success">{notice}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-gradient-ai py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.99] disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign In"}
        </button>
        <div className="flex items-center gap-3 text-[11px] font-medium tracking-wider text-subtle uppercase">
          <span className="h-px flex-1 bg-border" />
          Or
          <span className="h-px flex-1 bg-border" />
        </div>
        <button
          type="button"
          onClick={google}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-card py-2.5 text-sm font-medium transition-all duration-200 hover:border-primary/50"
        >
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5a4.7 4.7 0 0 1-2 3.1l3.2 2.5c1.9-1.8 3-4.4 3-7.5 0-.7-.1-1.4-.2-2H12z"
            />
            <path
              fill="#34A853"
              d="M6.5 14.3 5.8 14l-2.3 1.8A9 9 0 0 0 12 21c2.4 0 4.5-.8 6-2.3l-3.2-2.5c-.8.6-1.9.9-2.8.9-2.4 0-4.4-1.6-5.1-3.8z"
            />
            <path fill="#FBBC05" d="M3.5 8.2A9 9 0 0 0 3.5 15.8L6.5 13.5a5.4 5.4 0 0 1 0-3z" />
            <path
              fill="#4285F4"
              d="M12 6.6c1.3 0 2.5.5 3.5 1.4l2.6-2.6A9 9 0 0 0 3.5 8.2l3 2.3C7.2 8.2 9.4 6.6 12 6.6z"
            />
          </svg>
          Continue with Google
        </button>
      </form>
    </AuthLayout>
  );
}
