import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout, Field } from "@/components/AuthLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your account — StudySync" },
      {
        name: "description",
        content: "Create a free StudySync account and start a study room with your classmates.",
      },
      { property: "og:title", content: "Create your account — StudySync" },
      { property: "og:description", content: "Start a study room with your classmates for free." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignupPage,
});

const interests = [
  "DSA",
  "Web Development",
  "Java",
  "Python",
  "DBMS",
  "AI/ML",
  "Electronics",
  "Mathematics",
];

const levels = ["School", "Undergraduate", "Postgraduate", "Working professional"];

function SignupPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [picked, setPicked] = useState<string[]>(["DSA"]);
  const [level, setLevel] = useState("Undergraduate");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreed) {
      setError("Please accept the student code of conduct.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/onboarding`,
        data: { full_name: fullName, education_level: level, interests: picked },
      },
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.session) navigate({ to: "/onboarding" });
    else setNotice("Account created. Check your email to confirm, then sign in.");
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free for study groups of four. No card, no setup."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-secondary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <Field
          label="Full Name"
          placeholder="Zeenat Ara"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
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
          placeholder="At least 8 characters"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Field
          label="Confirm Password"
          type="password"
          placeholder="Re-enter your password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
        <label className="block">
          <span className="text-[13px] font-medium text-muted-foreground">Study interests</span>
          <select
            multiple
            value={picked}
            onChange={(e) =>
              setPicked(Array.from(e.target.selectedOptions).map((o) => o.value))
            }
            className="mt-1.5 h-28 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-primary/70 focus:ring-2 focus:ring-primary/25"
          >
            {interests.map((i) => (
              <option key={i} value={i} className="bg-card py-1">
                {i}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-subtle">
            Hold Ctrl / Cmd to pick more than one.
          </span>
        </label>
        <label className="block">
          <span className="text-[13px] font-medium text-muted-foreground">Education level</span>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm outline-none transition-all duration-200 focus:border-primary/70 focus:ring-2 focus:ring-primary/25"
          >
            {levels.map((l) => (
              <option key={l} value={l} className="bg-card">
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-start gap-2 text-[13px] text-muted-foreground">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 accent-primary"
          />
          I agree to the student code of conduct and terms.
        </label>
        {error && <p className="text-[13px] text-danger">{error}</p>}
        {notice && <p className="text-[13px] text-success">{notice}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-gradient-ai py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.99] disabled:opacity-60"
        >
          {busy ? "Creating account…" : "Create Account"}
        </button>
      </form>
    </AuthLayout>
  );
}
