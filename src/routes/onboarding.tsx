import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Set up your study profile — StudySync" },
      {
        name: "description",
        content:
          "Tell StudySync what you study, when you study and what you are working toward to get matched rooms and partners.",
      },
      { property: "og:title", content: "Set up your study profile — StudySync" },
      {
        property: "og:description",
        content: "Three quick steps to personalise your StudySync rooms and partner matches.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OnboardingPage,
});

const stepsMeta = [
  {
    question: "What do you study?",
    hint: "Pick as many as you like — we use these to match rooms and partners.",
    options: [
      "DSA",
      "Web Development",
      "Java",
      "Python",
      "DBMS",
      "AI/ML",
      "Electronics",
      "Mathematics",
      "Other",
    ],
  },
  {
    question: "When do you usually study?",
    hint: "We'll suggest rooms that are live when you're free.",
    options: ["Morning", "Afternoon", "Evening", "Night"],
  },
  {
    question: "What are you working toward?",
    hint: "Your goals shape session recaps and weekly targets.",
    options: [
      "Placements",
      "Exams",
      "Projects",
      "Interview Preparation",
      "Competitive Programming",
      "General Learning",
    ],
  },
];

function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[][]>([[], [], []]);

  const current = stepsMeta[step]!;
  const selected = picked[step] ?? [];

  const toggle = (option: string) =>
    setPicked((prev) =>
      prev.map((list, i) =>
        i === step
          ? list.includes(option)
            ? list.filter((o) => o !== option)
            : [...list, option]
          : list,
      ),
    );

  return (
    <div className="bg-hero-glow flex min-h-screen flex-col px-5 py-8 sm:px-12">
      <Logo />
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center py-10">
        <div className="flex items-center gap-2">
          {stepsMeta.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-all duration-200",
                i <= step ? "bg-gradient-ai" : "bg-elevated",
              )}
            />
          ))}
        </div>
        <p className="mt-6 text-[13px] font-semibold tracking-wider text-secondary uppercase">
          Step {step + 1} of {stepsMeta.length}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold">{current.question}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{current.hint}</p>

        <div className="mt-8 flex flex-wrap gap-2.5">
          {current.options.map((option) => {
            const active = selected.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => toggle(option)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                  active
                    ? "border-primary/60 bg-card text-foreground shadow-[var(--shadow-glow)]"
                    : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {active && <Check className="size-4 text-secondary" />}
                {option}
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 0 ? navigate({ to: "/signup" }) : setStep(step - 1))}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium transition-all duration-200 hover:border-primary/50"
          >
            <ArrowLeft className="size-4" /> Back
          </button>
          <button
            type="button"
            onClick={() =>
              step === stepsMeta.length - 1 ? navigate({ to: "/dashboard" }) : setStep(step + 1)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-ai px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
          >
            {step === stepsMeta.length - 1 ? "Finish Setup" : "Continue"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
