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

function SignupPage() {
  const navigate = useNavigate();
  return (
    <AuthLayout
      title="Start studying"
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
          navigate({ to: "/dashboard" });
        }}
      >
        <Field label="Full name" placeholder="Zeenat Ara" />
        <Field label="College email" type="email" placeholder="you@college.edu" />
        <Field label="Course / branch" placeholder="Electronics & Communication" />
        <Field label="Password" type="password" placeholder="At least 8 characters" />
        <label className="flex items-start gap-2 text-[13px] text-muted-foreground">
          <input type="checkbox" className="mt-0.5 accent-primary" />
          I agree to the student code of conduct and terms.
        </label>
        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-ai py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.99]"
        >
          Create account
        </button>
      </form>
    </AuthLayout>
  );
}
