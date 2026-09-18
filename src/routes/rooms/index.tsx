import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Plus, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { rooms } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rooms/")({
  head: () => ({
    meta: [
      { title: "Study rooms — StudySync" },
      {
        name: "description",
        content: "Browse live and scheduled StudySync study rooms by subject and join in one tap.",
      },
      { property: "og:title", content: "Study rooms — StudySync" },
      { property: "og:description", content: "Browse live and scheduled study rooms by subject." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoomsPage,
});

const filters = ["All", "Live", "Scheduled", "Idle"] as const;

function RoomsPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");

  const visible = rooms.filter((r) => {
    const byStatus = filter === "All" || r.status === filter.toLowerCase();
    const byQuery =
      !query ||
      `${r.name} ${r.subject} ${r.topic}`.toLowerCase().includes(query.toLowerCase());
    return byStatus && byQuery;
  });

  return (
    <AppShell
      title="Study rooms"
      subtitle="Join a room that's already going, or open your own."
      action={
        <button className="hidden items-center gap-2 rounded-lg bg-gradient-ai px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 sm:flex">
          <Plus className="size-4" /> Create room
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-56 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5">
          <Search className="size-4 text-subtle" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by subject or topic"
            className="w-full bg-transparent text-sm outline-none placeholder:text-subtle"
          />
        </div>
        <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-md px-3 py-1.5 text-[13px] font-medium transition-all duration-200",
                filter === f
                  ? "bg-elevated text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((r) => (
          <Link
            key={r.id}
            to="/rooms/$roomId"
            params={{ roomId: r.id }}
            className="surface-card flex flex-col p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {r.subject}
              </span>
              <StatusPill status={r.status} startsIn={r.startsIn} />
            </div>
            <h3 className="mt-4 text-[17px] font-semibold">{r.name}</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">{r.topic}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {r.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-elevated px-2 py-1 text-[11px] text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-[13px]">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Users className="size-4" /> {r.members}/{r.capacity}
              </span>
              <span className="text-muted-foreground">Host {r.host}</span>
            </div>
          </Link>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-16 text-center text-sm text-muted-foreground">
          No rooms match that. Try a different subject.
        </p>
      )}
    </AppShell>
  );
}

export function StatusPill({
  status,
  startsIn,
}: {
  status: string;
  startsIn?: string | undefined;
}) {
  if (status === "live")
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
        <span className="size-1.5 rounded-full bg-success" /> LIVE
      </span>
    );
  if (status === "scheduled")
    return (
      <span className="rounded-full bg-warning/15 px-2.5 py-1 text-[11px] font-semibold text-warning">
        {startsIn ?? "Scheduled"}
      </span>
    );
  return (
    <span className="rounded-full bg-elevated px-2.5 py-1 text-[11px] font-semibold text-subtle">
      Idle
    </span>
  );
}
