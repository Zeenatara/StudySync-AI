import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthLayout, Field } from "@/components/AuthLayout";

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
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ to: "/onboarding" });
        }}
      >
        <Field label="Full Name" placeholder="Zeenat Ara" />
        <Field label="Email" type="email" placeholder="you@college.edu" />
        <Field label="Password" type="password" placeholder="At least 8 characters" />
        <Field label="Confirm Password" type="password" placeholder="Re-enter your password" />
        <label className="block">
          <span className="text-[13px] font-medium text-muted-foreground">Study interests</span>
          <select
            multiple
            defaultValue={["DSA"]}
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
            defaultValue="Undergraduate"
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
          <input type="checkbox" className="mt-0.5 accent-primary" />I agree to the student code of
          conduct and terms.
        </label>
        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-ai py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.99]"
        >
          Create Account
        </button>
      </form>
    </AuthLayout>
  );
}
