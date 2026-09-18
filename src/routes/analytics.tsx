import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Flame, Target, Timer } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { currentUser, focusTrend, goals, subjectSplit } from "@/data/mock";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — StudySync" },
      {
        name: "description",
        content:
          "Track focus hours, subject balance and weekly goals from your StudySync study sessions.",
      },
      { property: "og:title", content: "Analytics — StudySync" },
      {
        property: "og:description",
        content: "Focus hours, subject balance and weekly study goals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyticsPage,
});

const totalHours = focusTrend.reduce((a, b) => a + b.hours, 0);
const avgFocus = Math.round(focusTrend.reduce((a, b) => a + b.focus, 0) / focusTrend.length);

const stats = [
  { label: "Hours this week", value: `${totalHours.toFixed(1)}h`, icon: Timer },
  { label: "Average focus score", value: `${avgFocus}%`, icon: Target },
  { label: "Current streak", value: `${currentUser.streak} days`, icon: Flame },
  { label: "Hours this month", value: `${currentUser.focusHours}h`, icon: BarChart3 },
];

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-elevated px-3 py-2 text-xs shadow-card">
      <p className="font-semibold">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-muted-foreground">
          {p.dataKey}: {p.value}
        </p>
      ))}
    </div>
  );
}

function AnalyticsPage() {
  return (
    <AppShell title="Analytics" subtitle="How your focus is trending across subjects.">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="surface-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <s.icon className="size-4 text-secondary" />
              {s.label}
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="surface-card p-5">
          <h2 className="font-display text-lg font-bold">Focus hours</h2>
          <p className="text-xs text-muted-foreground">Daily study hours over the last week.</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={focusTrend}>
                <defs>
                  <linearGradient id="hoursFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={28} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#hoursFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="surface-card p-5">
          <h2 className="font-display text-lg font-bold">Subject balance</h2>
          <p className="text-xs text-muted-foreground">Hours logged per subject.</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectSplit}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="subject" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={28} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "hsl(var(--muted)/0.2)" }} />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]} fill="hsl(var(--secondary))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="surface-card mt-4 p-5">
        <h2 className="font-display text-lg font-bold">Weekly goals</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.value / g.target) * 100));
            return (
              <div key={g.id} className="rounded-xl border border-border bg-elevated p-4">
                <p className="text-sm font-semibold">{g.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {g.value}
                  {g.unit} of {g.target}
                  {g.unit}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-card">
                  <div className="h-full rounded-full bg-gradient-ai" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-subtle">{pct}% complete</p>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
