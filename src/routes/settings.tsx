import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Palette, ShieldCheck, Video } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { currentUser } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — StudySync" },
      {
        name: "description",
        content:
          "Manage your StudySync account, notifications, room defaults and privacy preferences.",
      },
      { property: "og:title", content: "Settings — StudySync" },
      {
        property: "og:description",
        content: "Account, notification, room and privacy preferences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

type ToggleKey =
  | "sessionReminders"
  | "roomInvites"
  | "weeklyDigest"
  | "joinMuted"
  | "cameraOff"
  | "autoSummary"
  | "publicProfile"
  | "showStreak";

const groups: { title: string; icon: typeof Bell; items: { key: ToggleKey; label: string; desc: string }[] }[] = [
  {
    title: "Notifications",
    icon: Bell,
    items: [
      {
        key: "sessionReminders",
        label: "Session reminders",
        desc: "Ping me 10 minutes before a scheduled session.",
      },
      { key: "roomInvites", label: "Room invites", desc: "Notify me when a partner invites me." },
      { key: "weeklyDigest", label: "Weekly digest", desc: "A Sunday summary of my focus hours." },
    ],
  },
  {
    title: "Study rooms",
    icon: Video,
    items: [
      { key: "joinMuted", label: "Join muted", desc: "Always start sessions with my mic off." },
      { key: "cameraOff", label: "Camera off by default", desc: "Start with my camera disabled." },
      {
        key: "autoSummary",
        label: "AI session summary",
        desc: "Generate notes and action items after each session.",
      },
    ],
  },
  {
    title: "Privacy",
    icon: ShieldCheck,
    items: [
      { key: "publicProfile", label: "Public profile", desc: "Let other students find my profile." },
      { key: "showStreak", label: "Show streak", desc: "Display my streak on my profile card." },
    ],
  },
];

function SettingsPage() {
  const [toggles, setToggles] = useState<Record<ToggleKey, boolean>>({
    sessionReminders: true,
    roomInvites: true,
    weeklyDigest: false,
    joinMuted: true,
    cameraOff: false,
    autoSummary: true,
    publicProfile: true,
    showStreak: true,
  });

  const flip = (key: ToggleKey) => setToggles((t) => ({ ...t, [key]: !t[key] }));

  return (
    <AppShell title="Settings" subtitle="Control notifications, room defaults and privacy.">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <section className="surface-card p-5">
          <div className="flex items-center gap-2">
            <Palette className="size-4 text-secondary" />
            <h2 className="font-display text-lg font-bold">Account</h2>
          </div>
          <div className="mt-4 space-y-3">
            {[
              { label: "Full name", value: currentUser.name },
              { label: "Username", value: currentUser.handle },
              { label: "University", value: currentUser.university },
              { label: "Major", value: currentUser.major },
            ].map((f) => (
              <label key={f.label} className="block">
                <span className="text-xs font-medium text-subtle">{f.label}</span>
                <input
                  defaultValue={f.value}
                  className="mt-1 w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-primary/60"
                />
              </label>
            ))}
          </div>
          <button className="mt-5 w-full rounded-lg bg-gradient-ai px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90">
            Save changes
          </button>
        </section>

        <div className="space-y-4">
          {groups.map((g) => (
            <section key={g.title} className="surface-card p-5">
              <div className="flex items-center gap-2">
                <g.icon className="size-4 text-secondary" />
                <h2 className="font-display text-lg font-bold">{g.title}</h2>
              </div>
              <div className="mt-4 space-y-2">
                {g.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border bg-elevated p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={toggles[item.key]}
                      aria-label={item.label}
                      onClick={() => flip(item.key)}
                      className={cn(
                        "relative h-6 w-11 shrink-0 rounded-full transition-all duration-200",
                        toggles[item.key] ? "bg-gradient-ai" : "bg-card border border-border",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-1 size-4 rounded-full bg-foreground transition-all duration-200",
                          toggles[item.key] ? "left-6" : "left-1",
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
