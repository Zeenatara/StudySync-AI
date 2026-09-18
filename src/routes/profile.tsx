import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Flame, GraduationCap, Timer, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { currentUser, rooms, studyBuddies, subjectSplit } from "@/data/mock";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — StudySync" },
      {
        name: "description",
        content:
          "Your StudySync profile: study streak, focus hours, subjects and recent study rooms.",
      },
      { property: "og:title", content: "Profile — StudySync" },
      {
        property: "og:description",
        content: "Study streak, focus hours, subjects and recent rooms.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const badges = [
  { name: "12-day streak", desc: "Studied every day for two weeks" },
  { name: "Night owl", desc: "20 sessions after 21:00" },
  { name: "Helper", desc: "Answered 40 doubts in rooms" },
  { name: "Deep focus", desc: "Five 2-hour uninterrupted blocks" },
];

function ProfilePage() {
  return (
    <AppShell title="Profile" subtitle="Your study identity and progress.">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <section className="surface-card p-6">
          <div className="flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-gradient-ai font-display text-xl font-bold text-primary-foreground">
              {currentUser.initials}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold">{currentUser.name}</h2>
              <p className="text-sm text-muted-foreground">{currentUser.handle}</p>
            </div>
          </div>
          <div className="mt-5 space-y-2 text-sm">
            <p className="flex items-center gap-2 text-muted-foreground">
              <GraduationCap className="size-4 text-secondary" />
              {currentUser.major}
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <Users className="size-4 text-secondary" />
              {currentUser.university} · {currentUser.year}
            </p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-elevated p-4">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Flame className="size-4 text-warning" /> Streak
              </p>
              <p className="mt-1 font-display text-xl font-bold">{currentUser.streak} days</p>
            </div>
            <div className="rounded-xl border border-border bg-elevated p-4">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Timer className="size-4 text-secondary" /> Focus
              </p>
              <p className="mt-1 font-display text-xl font-bold">{currentUser.focusHours}h</p>
            </div>
          </div>
          <Link
            to="/settings"
            className="mt-5 block rounded-lg border border-border px-4 py-2 text-center text-[13px] font-medium transition-all duration-200 hover:border-primary/50"
          >
            Edit profile & settings
          </Link>
        </section>

        <div className="space-y-4">
          <section className="surface-card p-5">
            <div className="flex items-center gap-2">
              <Award className="size-4 text-secondary" />
              <h2 className="font-display text-lg font-bold">Badges</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {badges.map((b) => (
                <div key={b.name} className="rounded-xl border border-border bg-elevated p-4">
                  <p className="text-sm font-semibold">{b.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{b.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Subjects</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {subjectSplit.map((s) => (
                <span
                  key={s.subject}
                  className="rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs"
                >
                  {s.subject} · {s.hours}h
                </span>
              ))}
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Recent rooms</h2>
            <div className="mt-3 space-y-2">
              {rooms.slice(0, 3).map((r) => (
                <Link
                  key={r.id}
                  to="/rooms/$roomId"
                  params={{ roomId: r.id }}
                  className="flex items-center justify-between rounded-xl border border-border bg-elevated p-3.5 transition-all duration-200 hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.topic}</p>
                  </div>
                  <span className="text-xs text-subtle">{r.subject}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Study partners</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {studyBuddies.map((b) => (
                <span
                  key={b.id}
                  className="flex items-center gap-2 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs"
                >
                  <span className="flex size-6 items-center justify-center rounded-md bg-card text-[10px] font-bold">
                    {b.initials}
                  </span>
                  {b.name}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
