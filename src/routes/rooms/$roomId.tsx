import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Users, Target, Clock, Shield } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusPill } from "@/routes/rooms/index";
import { participants, rooms } from "@/data/mock";

export const Route = createFileRoute("/rooms/$roomId")({
  head: () => ({
    meta: [
      { title: "Room details — StudySync" },
      {
        name: "description",
        content: "Room agenda, members and focus rules before you join the study session.",
      },
      { property: "og:title", content: "Room details — StudySync" },
      { property: "og:description", content: "Agenda, members and focus rules for this room." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoomDetail,
});

function RoomDetail() {
  const { roomId } = Route.useParams();
  const room = rooms.find((r) => r.id === roomId);

  if (!room) {
    return (
      <AppShell title="Room not found" subtitle="This room may have ended.">
        <Link to="/rooms" className="text-sm text-secondary hover:underline">
          ← Back to rooms
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={room.name}
      subtitle={`${room.subject} · hosted by ${room.host}`}
      action={
        <Link
          to="/session/$sessionId"
          params={{ sessionId: room.id }}
          className="rounded-lg bg-gradient-ai px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90"
        >
          {room.status === "live" ? "Join room" : "Start session"}
        </Link>
      }
    >
      <Link
        to="/rooms"
        className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-all duration-200 hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All rooms
      </Link>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="surface-card p-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill status={room.status} startsIn={room.startsIn} />
              {room.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-elevated px-2 py-1 text-[11px] text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
            <h2 className="mt-4 font-display text-xl font-bold">Today's focus</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{room.topic}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Users, label: "Members", value: `${room.members}/${room.capacity}` },
                { icon: Clock, label: "Planned length", value: "2 hours" },
                { icon: Target, label: "Room focus score", value: `${room.focusScore}%` },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-border bg-elevated p-4">
                  <s.icon className="size-4 text-secondary" />
                  <p className="mt-2 text-xs text-muted-foreground">{s.label}</p>
                  <p className="font-display text-lg font-bold">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card p-6">
            <h2 className="font-display text-lg font-bold">Agenda</h2>
            <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                "10 min — set goals and split the problem set",
                "50 min — focused pomodoro, mics off",
                "10 min — break",
                "45 min — walk through solutions on the whiteboard",
                "5 min — AI recap and next steps",
              ].map((a, i) => (
                <li key={a} className="flex gap-3">
                  <span className="font-display text-xs font-bold text-subtle">0{i + 1}</span>
                  {a}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-4">
          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">In this room</h2>
            <div className="mt-4 space-y-3">
              {participants.slice(0, room.members || 3).map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-elevated text-xs font-bold">
                    {p.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="surface-card p-5">
            <div className="flex items-center gap-2">
              <Shield className="size-4 text-secondary" />
              <h2 className="font-display text-lg font-bold">Room rules</h2>
            </div>
            <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
              <li>• Cameras on during focus blocks</li>
              <li>• Questions go in the doubt queue</li>
              <li>• No solutions before the timer ends</li>
            </ul>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
