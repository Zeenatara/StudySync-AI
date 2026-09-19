import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { schedule } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/schedule")({
  head: () => ({
    meta: [
      { title: "Schedule — StudySync" },
      {
        name: "description",
        content: "Plan study sessions, focus blocks and group reviews across your week.",
      },
      { property: "og:title", content: "Schedule — StudySync" },
      { property: "og:description", content: "Plan study sessions and focus blocks for the week." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SchedulePage,
});

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const blocks: Record<string, { label: string; tone: string; time: string }[]> = {
  Mon: [{ label: "Signals revision", tone: "primary", time: "19:00" }],
  Tue: [{ label: "DSA grind", tone: "secondary", time: "21:00" }],
  Wed: [],
  Thu: [
    { label: "Deep work", tone: "success", time: "07:30" },
    { label: "ML paper club", tone: "primary", time: "18:00" },
  ],
  Fri: [{ label: "Doubt clearing", tone: "warning", time: "17:00" }],
  Sat: [{ label: "Organic chem", tone: "secondary", time: "11:00" }],
  Sun: [{ label: "Weekly review", tone: "success", time: "20:00" }],
};

function SchedulePage() {
  return (
    <AppShell
      title="Schedule"
      subtitle="Your study week at a glance."
      action={
        <button className="hidden items-center gap-2 rounded-lg bg-gradient-ai px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 sm:flex">
          <Plus className="size-4" /> Add session
        </button>
      }
    >
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
        <section className="surface-card p-5">
          <h2 className="font-display text-lg font-bold">This week</h2>
          <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-4 xl:grid-cols-7">
            {days.map((d) => (
              <div key={d} className="min-h-40 rounded-xl border border-border bg-elevated p-3">

                <p className="text-xs font-semibold text-subtle">{d}</p>
                <div className="mt-3 space-y-2">
                  {(blocks[d] ?? []).length === 0 && (
                    <p className="text-[11px] text-subtle">Free</p>
                  )}
                  {(blocks[d] ?? []).map((b) => (
                    <div
                      key={b.label}
                      className={cn(
                        "rounded-lg border p-2 text-[11px] leading-snug",
                        b.tone === "primary" && "border-primary/40 bg-primary/10",
                        b.tone === "secondary" && "border-secondary/40 bg-secondary/10",
                        b.tone === "success" && "border-success/40 bg-success/10",
                        b.tone === "warning" && "border-warning/40 bg-warning/10",
                      )}
                    >
                      <p className="font-medium">{b.label}</p>
                      <p className="text-subtle">{b.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card p-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-secondary" />
            <h2 className="font-display text-lg font-bold">Upcoming</h2>
          </div>
          <div className="mt-4 space-y-3">
            {schedule.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-border bg-elevated p-4 transition-all duration-200 hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{s.title}</p>
                  <span className="rounded-md bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                    {s.type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.day} · {s.time}
                </p>
                <p className="mt-1 text-xs text-subtle">{s.with}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
