import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Flame, Target, Users, Sparkles, ArrowRight, Video } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/ui/stat-card";
import { aiSummary, currentUser, goals, rooms, schedule, studyBuddies } from "@/data/mock";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — StudySync" },
      {
        name: "description",
        content: "Your focus hours, live study rooms, session goals and latest AI recap.",
      },
      { property: "og:title", content: "Dashboard — StudySync" },
      { property: "og:description", content: "Focus hours, live rooms, goals and AI recaps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const live = rooms.filter((r) => r.status === "live").slice(0, 3);

  return (
    <AppShell
      title={`Good evening, ${currentUser.name.split(" ")[0]}`}
      subtitle="Two rooms are live right now and your weekly goal is 73% done."
      action={
        <Link
          to="/rooms"
          className="hidden items-center gap-2 rounded-lg bg-gradient-ai px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 sm:flex"
        >
          <Video className="size-4" /> New room
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Focus hours this week" value="14.6h" hint="+2.3h vs last week" icon={Clock} />
        <StatCard label="Current streak" value={`${currentUser.streak} days`} hint="Best: 19 days" icon={Flame} />
        <StatCard label="Goals completed" value="7 / 10" hint="3 due this weekend" icon={Target} />
        <StatCard label="Study partners" value="14" hint="4 active today" icon={Users} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-4">
          <section className="surface-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Live now</h2>
              <Link to="/rooms" className="text-[13px] text-secondary hover:underline">
                All rooms
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {live.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-elevated p-4 transition-all duration-200 hover:border-primary/40"
                >
                  <span className="flex items-center gap-2 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
                    <span className="size-1.5 rounded-full bg-success" /> LIVE
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{r.name}</p>
                    <p className="truncate text-[13px] text-muted-foreground">
                      {r.topic} · {r.members}/{r.capacity} studying
                    </p>
                  </div>
                  <Link
                    to="/session/$sessionId"
                    params={{ sessionId: r.id }}
                    className="rounded-lg bg-gradient-ai px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90"
                  >
                    Join
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-secondary" />
              <h2 className="font-display text-lg font-bold">Latest AI recap</h2>
            </div>
            <p className="mt-1 text-[13px] text-muted-foreground">{aiSummary.headline}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {aiSummary.bullets.map((b) => (
                <li key={b} className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl border border-border bg-elevated p-4">
              <p className="text-xs font-semibold tracking-wider text-subtle uppercase">
                Action items
              </p>
              <ul className="mt-2 space-y-1.5 text-[13px] text-muted-foreground">
                {aiSummary.actions.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Your goals</h2>
            <div className="mt-4 space-y-4">
              {goals.map((g) => (
                <div key={g.id}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium">{g.label}</span>
                    <span className="text-muted-foreground">
                      {g.value}
                      {g.unit} / {g.target}
                      {g.unit}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-elevated">
                    <div
                      className="h-full rounded-full bg-gradient-ai"
                      style={{ width: `${Math.min(100, (g.value / g.target) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Up next</h2>
              <Link to="/schedule" className="text-[13px] text-secondary hover:underline">
                Schedule
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {schedule.slice(0, 3).map((s) => (
                <div key={s.id} className="rounded-xl border border-border bg-elevated p-3.5">
                  <p className="text-sm font-semibold">{s.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {s.day} · {s.time}
                  </p>
                  <p className="mt-1 text-xs text-subtle">{s.with}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Suggested partners</h2>
            <div className="mt-4 space-y-3">
              {studyBuddies.slice(0, 3).map((b) => (
                <div key={b.id} className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-elevated text-xs font-bold">
                    {b.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{b.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{b.subject}</p>
                  </div>
                  <span className="text-xs font-semibold text-success">{b.match}%</span>
                </div>
              ))}
            </div>
            <Link
              to="/discover"
              className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-border py-2 text-[13px] font-medium transition-all duration-200 hover:border-primary/50"
            >
              Discover more <ArrowRight className="size-3.5" />
            </Link>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
