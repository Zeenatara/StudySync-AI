import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { Check } from "lucide-react";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-5 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-[13px] text-muted-foreground">{footer}</p>
        </div>
        <Link to="/" className="text-xs text-subtle transition-all duration-200 hover:text-foreground">
          ← Back to home
        </Link>
      </div>
      <div className="bg-hero-glow relative hidden overflow-hidden border-l border-border bg-surface p-12 lg:flex lg:flex-col lg:justify-center">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full opacity-[0.18]"
          viewBox="0 0 400 600"
          preserveAspectRatio="none"
        >
          <g stroke="var(--secondary)" strokeWidth="0.7" fill="none">
            <path d="M40 90 L180 160 L320 70 M180 160 L150 330 L330 300 M150 330 L60 470 L250 520 L330 300" />
          </g>
          <g fill="var(--primary)">
            {[
              [40, 90],
              [180, 160],
              [320, 70],
              [150, 330],
              [330, 300],
              [60, 470],
              [250, 520],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
            ))}
          </g>
        </svg>
        <h2 className="relative max-w-sm font-display text-3xl leading-tight font-bold">
          Your <span className="text-gradient-ai">study room</span> is waiting.
        </h2>
        <div className="mt-8 space-y-4">
          {[
            "Shared whiteboard and code pad in every room",
            "Room-wide pomodoro and session goals",
            "AI recap with action items after you leave",
            "Focus analytics across subjects and weeks",
          ].map((t) => (
            <div key={t} className="flex gap-3 text-sm text-muted-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              {t}
            </div>
          ))}
        </div>
        <div className="surface-card mt-10 max-w-sm p-5">
          <p className="text-sm leading-relaxed">
            “Three of us cleared an entire semester of signals in eight sessions.”
          </p>
          <p className="mt-3 text-xs text-subtle">Priya K. — 3rd year, ECE</p>
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  type = "text",
  placeholder,
}: {
  label: string;
  type?: string;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm outline-none transition-all duration-200 placeholder:text-subtle focus:border-primary/70 focus:ring-2 focus:ring-primary/25"
      />
    </label>
  );
}
