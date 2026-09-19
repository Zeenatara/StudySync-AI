import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, Loader2, CalendarDays, Target, Lightbulb } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { generateStudyPlan, type StudyPlan } from "@/lib/study-plan.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/study-plan")({
  head: () => ({
    meta: [
      { title: "AI study plan — StudySync" },
      {
        name: "description",
        content:
          "Share your subjects, goals, availability and study style to get a personalised weekly study plan.",
      },
      { property: "og:title", content: "AI study plan — StudySync" },
      {
        property: "og:description",
        content: "A personalised weekly study plan built around your goals and availability.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudyPlanPage,
});

const SUBJECTS = [
  "DSA",
  "Web Development",
  "Java",
  "Python",
  "DBMS",
  "AI/ML",
  "Electronics",
  "Mathematics",
];
const GOALS = [
  "Placements",
  "Exams",
  "Projects",
  "Interview Preparation",
  "Competitive Programming",
  "General Learning",
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMES = ["Morning", "Afternoon", "Evening", "Night"];
const LENGTHS = ["25 min", "45 min", "60 min", "90 min"];
const STYLES = ["Solo deep work", "Group rooms", "Practice problems", "Notes & revision", "Teaching others"];

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-all duration-200",
        active
          ? "border-primary/60 bg-primary/15 text-foreground"
          : "border-border bg-elevated text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function useToggleList(initial: string[]) {
  const [value, setValue] = useState<string[]>(initial);
  const toggle = (item: string) =>
    setValue((v) => (v.includes(item) ? v.filter((i) => i !== item) : [...v, item]));
  return { value, toggle };
}

function StudyPlanPage() {
  const subjects = useToggleList(["DSA"]);
  const goals = useToggleList(["Placements"]);
  const days = useToggleList(["Mon", "Wed", "Fri"]);
  const times = useToggleList(["Evening"]);
  const styles = useToggleList(["Practice problems"]);
  const [goalNotes, setGoalNotes] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [sessionLength, setSessionLength] = useState("45 min");
  const [examDate, setExamDate] = useState("");

  const generate = useServerFn(generateStudyPlan);
  const mutation = useMutation<StudyPlan, Error>({
    mutationFn: () =>
      generate({
        data: {
          subjects: subjects.value,
          goals: goals.value,
          goalNotes,
          availableDays: days.value,
          timeOfDay: times.value,
          hoursPerWeek,
          sessionLength,
          studyStyle: styles.value,
          examDate,
        },
      }),
  });

  const plan = mutation.data;
  const canSubmit = subjects.value.length > 0 && days.value.length > 0 && !mutation.isPending;

  return (
    <AppShell
      title="AI study plan"
      subtitle="Tell us how you study and get a weekly plan built around it."
    >
      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <form
          className="surface-card space-y-6 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit) mutation.mutate();
          }}
        >
          <div>
            <p className="text-sm font-semibold">Subjects</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <Chip key={s} label={s} active={subjects.value.includes(s)} onClick={() => subjects.toggle(s)} />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold">Goals</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <Chip key={g} label={g} active={goals.value.includes(g)} onClick={() => goals.toggle(g)} />
              ))}
            </div>
            <textarea
              value={goalNotes}
              onChange={(e) => setGoalNotes(e.target.value)}
              rows={2}
              placeholder="Anything specific? e.g. weak at graphs and DP"
              className="mt-3 w-full rounded-lg border border-border bg-elevated px-3 py-2 text-[13px] outline-none placeholder:text-subtle focus:border-primary/50"
            />
          </div>

          <div>
            <p className="text-sm font-semibold">Available days</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <Chip key={d} label={d} active={days.value.includes(d)} onClick={() => days.toggle(d)} />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold">Preferred time of day</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {TIMES.map((t) => (
                <Chip key={t} label={t} active={times.value.includes(t)} onClick={() => times.toggle(t)} />
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold" htmlFor="hours">
                Hours per week: {hoursPerWeek}
              </label>
              <input
                id="hours"
                type="range"
                min={1}
                max={40}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--primary)]"
              />
            </div>
            <div>
              <p className="text-sm font-semibold">Session length</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {LENGTHS.map((l) => (
                  <Chip key={l} label={l} active={sessionLength === l} onClick={() => setSessionLength(l)} />
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold">How you like to study</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <Chip key={s} label={s} active={styles.value.includes(s)} onClick={() => styles.toggle(s)} />
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold" htmlFor="exam">
              Target date or exam (optional)
            </label>
            <input
              id="exam"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              placeholder="e.g. Placement drive on 12 Nov"
              className="mt-3 w-full rounded-lg border border-border bg-elevated px-3 py-2 text-[13px] outline-none placeholder:text-subtle focus:border-primary/50"
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-ai px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 disabled:opacity-50"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Building your plan…
              </>
            ) : (
              <>
                <Sparkles className="size-4" /> Generate my study plan
              </>
            )}
          </button>
          {mutation.isError && (
            <p className="text-[13px] text-danger">{mutation.error.message}</p>
          )}
        </form>

        <div className="space-y-4">
          {!plan && !mutation.isPending && (
            <section className="surface-card flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
              <Sparkles className="size-6 text-secondary" />
              <p className="font-display text-lg font-bold">Your plan appears here</p>
              <p className="max-w-sm text-[13px] text-muted-foreground">
                Pick your subjects, goals and free days, then generate a weekly schedule with
                milestones and study tips.
              </p>
            </section>
          )}

          {mutation.isPending && (
            <section className="surface-card space-y-3 p-5">
              <div className="h-5 w-1/2 animate-pulse rounded bg-elevated" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-elevated" />
              <div className="h-24 animate-pulse rounded-xl bg-elevated" />
              <div className="h-24 animate-pulse rounded-xl bg-elevated" />
            </section>
          )}

          {plan && (
            <>
              <section className="surface-card p-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-secondary" />
                  <h2 className="font-display text-lg font-bold">{plan.title}</h2>
                </div>
                <p className="mt-2 text-[13px] text-muted-foreground">{plan.summary}</p>
                <div className="mt-4 space-y-3">
                  {plan.weeklyFocus.map((f) => (
                    <div key={f.subject}>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-medium">{f.subject}</span>
                        <span className="text-muted-foreground">{f.hours}h</span>
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-elevated">
                        <div
                          className="h-full rounded-full bg-gradient-ai"
                          style={{ width: `${Math.min(100, (f.hours / hoursPerWeek) * 100)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-subtle">{f.why}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="surface-card p-5">
                <div className="flex items-center gap-2">
                  <CalendarDays className="size-4 text-secondary" />
                  <h2 className="font-display text-lg font-bold">Weekly sessions</h2>
                </div>
                <div className="mt-4 space-y-3">
                  {plan.sessions.map((s, i) => (
                    <div
                      key={`${s.day}-${s.time}-${i}`}
                      className="rounded-xl border border-border bg-elevated p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{s.subject}</p>
                        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                          {s.durationMinutes} min
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {s.day} · {s.time}
                      </p>
                      <p className="mt-1 text-xs text-subtle">{s.activity}</p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="grid gap-4 sm:grid-cols-2">
                <section className="surface-card p-5">
                  <div className="flex items-center gap-2">
                    <Target className="size-4 text-secondary" />
                    <h2 className="font-display text-base font-bold">Milestones</h2>
                  </div>
                  <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
                    {plan.milestones.map((m) => (
                      <li key={m} className="flex gap-2.5">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="surface-card p-5">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="size-4 text-secondary" />
                    <h2 className="font-display text-base font-bold">Tips</h2>
                  </div>
                  <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
                    {plan.tips.map((t) => (
                      <li key={t} className="flex gap-2.5">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
