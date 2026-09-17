import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg bg-gradient-ai",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <path
          d="M3.5 7.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-9Z"
          stroke="currentColor"
          strokeWidth="1.6"
          className="text-primary-foreground"
        />
        <path
          d="M14.5 10.5 20 7.2v9.6l-5.5-3.3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          className="text-primary-foreground"
        />
        <circle cx="7" cy="10" r="1.3" className="fill-primary-foreground" />
        <circle cx="11" cy="14" r="1.3" className="fill-primary-foreground" />
        <path
          d="M7.6 10.9 10.4 13"
          stroke="currentColor"
          strokeWidth="1.4"
          className="text-primary-foreground"
        />
      </svg>
    </span>
  );
}

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-lg font-extrabold tracking-tight">StudySync</span>
    </Link>
  );
}
