import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  LayoutDashboard,
  Video,
  CalendarDays,
  Compass,
  BarChart3,
  User,
  Settings,
  Bell,
  Search,
  Flame,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { currentUser } from "@/data/mock";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/rooms", label: "Study rooms", icon: Video },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/study-plan", label: "AI study plan", icon: Sparkles },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
] as const;

const secondary = [
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const item = (to: string, label: string, Icon: typeof Video) => (
    <Link
      key={to}
      to={to}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
        pathname.startsWith(to)
          ? "bg-elevated text-foreground shadow-card"
          : "text-muted-foreground hover:bg-surface hover:text-foreground",
      )}
    >
      <Icon className="size-[18px]" />
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface px-4 py-5 lg:flex">
        <Logo to="/dashboard" />
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          <p className="px-3 pb-2 text-xs font-semibold tracking-wider text-subtle uppercase">
            Study
          </p>
          {nav.map((n) => item(n.to, n.label, n.icon))}
          <p className="mt-6 px-3 pb-2 text-xs font-semibold tracking-wider text-subtle uppercase">
            Account
          </p>
          {secondary.map((n) => item(n.to, n.label, n.icon))}
        </nav>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Flame className="size-4 text-warning" />
            {currentUser.streak} day streak
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {currentUser.focusHours}h focused this month. Keep it going.
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-8">
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-2xl font-bold">{title}</h1>
              {subtitle && (
                <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-[13px] text-muted-foreground transition-all duration-200 hover:border-primary/50 hover:text-foreground md:flex">
                <Search className="size-4" />
                Search rooms
              </button>
              <button className="relative rounded-lg border border-border bg-card p-2 text-muted-foreground transition-all duration-200 hover:text-foreground">
                <Bell className="size-[18px]" />
                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-secondary" />
              </button>
              {action}
              <Link
                to="/profile"
                className="flex size-9 items-center justify-center rounded-lg bg-gradient-ai text-[13px] font-bold text-primary-foreground"
              >
                {currentUser.initials}
              </Link>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 lg:hidden">
            {[...nav, ...secondary].map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all duration-200",
                  pathname.startsWith(n.to)
                    ? "bg-elevated text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="px-5 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
