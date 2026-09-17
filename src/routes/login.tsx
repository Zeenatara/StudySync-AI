import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthLayout, Field } from "@/components/AuthLayout";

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
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to rejoin your rooms and pick up where your group stopped."
      footer={
        <>
          New to StudySync?{" "}
          <Link to="/signup" className="font-medium text-secondary hover:underline">
            Create an account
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
        <Field label="College email" type="email" placeholder="you@college.edu" />
        <Field label="Password" type="password" placeholder="••••••••" />
        <div className="flex items-center justify-between text-[13px]">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input type="checkbox" className="accent-primary" /> Keep me signed in
          </label>
          <button type="button" className="text-secondary hover:underline">
            Forgot password?
          </button>
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-ai py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.99]"
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => navigate({ to: "/dashboard" })}
          className="w-full rounded-xl border border-border bg-card py-2.5 text-sm font-medium transition-all duration-200 hover:border-primary/50"
        >
          Continue with college SSO
        </button>
      </form>
    </AuthLayout>
  );
}
