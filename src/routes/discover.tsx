import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Sparkles, UserPlus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { rooms, studyBuddies } from "@/data/mock";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover — StudySync" },
      {
        name: "description",
        content: "Find study partners, subject communities and open rooms matched to your courses.",
      },
      { property: "og:title", content: "Discover — StudySync" },
      { property: "og:description", content: "Find study partners and communities for your courses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverPage,
});

const communities = [
  { name: "Algorithms & DS", members: 1240, desc: "Daily problem rooms, weekend contests." },
  { name: "ECE Core", members: 860, desc: "Signals, networks, control systems." },
  { name: "Applied Maths", members: 640, desc: "Linear algebra, probability, transforms." },
  { name: "Machine Learning", members: 1520, desc: "Paper club and project pods." },
];

function DiscoverPage() {
  return (
    <AppShell title="Discover" subtitle="People and rooms matched to what you're studying.">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section className="surface-card p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-secondary" />
            <h2 className="font-display text-lg font-bold">Recommended rooms</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {rooms.slice(0, 4).map((r) => (
              <Link
                key={r.id}
                to="/rooms/$roomId"
                params={{ roomId: r.id }}
                className="rounded-xl border border-border bg-elevated p-4 transition-all duration-200 hover:border-primary/40"
              >
                <p className="text-sm font-semibold">{r.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{r.topic}</p>
                <p className="mt-3 text-xs text-subtle">
                  {r.subject} · {r.members}/{r.capacity}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="surface-card p-5">
          <div className="flex items-center gap-2">
            <UserPlus className="size-4 text-secondary" />
            <h2 className="font-display text-lg font-bold">Study partners</h2>
          </div>
          <div className="mt-4 space-y-3">
            {studyBuddies.map((b) => (
              <div
                key={b.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-3.5"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-card text-xs font-bold">
                  {b.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.subject}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-success">{b.match}% match</p>
                  <button className="mt-1 rounded-md border border-border px-2 py-1 text-[11px] transition-all duration-200 hover:border-primary/50">
                    Invite
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="surface-card mt-4 p-5">
        <div className="flex items-center gap-2">
          <Compass className="size-4 text-secondary" />
          <h2 className="font-display text-lg font-bold">Communities</h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {communities.map((c) => (
            <div
              key={c.name}
              className="rounded-xl border border-border bg-elevated p-4 transition-all duration-200 hover:border-primary/40"
            >
              <p className="text-sm font-semibold">{c.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{c.desc}</p>
              <p className="mt-3 text-xs text-subtle">{c.members.toLocaleString()} students</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
