import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Sparkles,
  PenTool,
  Code2,
  Timer,
  BarChart3,
  Users,
  ArrowRight,
  Check,
  Video,
  Brain,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudySync — Study rooms with AI session summaries" },
      {
        name: "description",
        content:
          "StudySync gives students video study rooms with a shared whiteboard, code pad, focus timers and an AI summary after every session.",
      },
      { property: "og:title", content: "StudySync — Study rooms with AI session summaries" },
      {
        property: "og:description",
        content: "Video study rooms with a whiteboard, code pad, focus timers and AI recaps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How It Works" },
  { href: "#students", label: "For Students" },
  { href: "#pricing", label: "Pricing" },
];

const features = [
  {
    icon: Video,
    title: "Smart Study Rooms",
    body: "Focused rooms designed specifically for collaborative learning.",
  },
  {
    icon: Sparkles,
    title: "AI Study Assistant",
    body: "Summarizes sessions and identifies topics that need revision.",
  },
  {
    icon: Code2,
    title: "Collaborative Workspace",
    body: "Code editor, whiteboard, notes, and chat inside the same room.",
  },
  {
    icon: Timer,
    title: "Focus Mode",
    body: "Reduce distractions and study together silently.",
  },
  {
    icon: BarChart3,
    title: "Session Intelligence",
    body: "Track study time, topics discussed, goals, and progress.",
  },
  {
    icon: Users,
    title: "Study Partner Discovery",
    body: "Find students studying similar subjects.",
  },
];

const steps = [
  {
    title: "Create or join a room",
    body: "Pick a subject, set a goal for the session and invite classmates with one link.",
  },
  {
    title: "Study together",
    body: "Video, whiteboard, code pad and notes in one workspace with a shared focus timer.",
  },
  {
    title: "Get your AI recap",
    body: "A summary of what you covered, open questions and action items lands in your dashboard.",
  },
];

const plans = [
  {
    name: "Free",
    price: "₹0",
    note: "For casual study groups",
    perks: ["Up to 4 in a room", "Whiteboard & chat", "2 AI summaries / week", "7-day history"],
  },
  {
    name: "Student Pro",
    price: "₹199",
    note: "Per month, billed termly",
    perks: [
      "Up to 20 in a room",
      "Code pad & breakout tables",
      "Unlimited AI summaries",
      "Full analytics & goals",
    ],
    featured: true,
  },
  {
    name: "Campus",
    price: "Custom",
    note: "For departments & clubs",
    perks: ["SSO for your college", "Club & cohort spaces", "Admin analytics", "Priority support"],
  },
];

function Landing() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-200",
          scrolled
            ? "border-b border-border bg-background/85 py-2.5 backdrop-blur-md"
            : "border-b border-transparent py-5",
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5">
          <Logo />
          <nav className="hidden flex-1 items-center gap-7 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[13px] font-medium text-muted-foreground transition-all duration-200 hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Link
              to="/login"
              className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-muted-foreground transition-all duration-200 hover:text-foreground"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-gradient-ai px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
            >
              Start Studying
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-hero-glow relative overflow-hidden px-5 pt-36 pb-20">
        <div className="mx-auto max-w-6xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5 text-secondary" />
            AI session recaps are now on every room
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-[40px] leading-[1.1] font-extrabold sm:text-6xl">
            Study together.
            <br />
            <span className="text-gradient-ai">Think better.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            StudySync brings video collaboration, shared study tools, and AI-powered learning
            insights into one focused workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-ai px-5 py-3 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
            >
              Start a Study Room <ArrowRight className="size-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold transition-all duration-200 hover:border-primary/50"
            >
              Explore Features
            </a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[13px] text-muted-foreground">
            {["No card required", "Works on campus Wi-Fi", "Free for study groups of 4"].map(
              (t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-success" /> {t}
                </span>
              ),
            )}
          </div>

          {/* Hero workspace mock */}
          <div className="mt-14 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-lift)]">
            <div className="flex items-center justify-between px-2 py-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                <span className="size-2 rounded-full bg-danger" />
                DSA Grind Night · live
              </div>
              <div className="flex items-center -space-x-2">
                {["AM", "ZA", "PK", "MS", "+3"].map((p) => (
                  <span
                    key={p}
                    className="flex size-7 items-center justify-center rounded-full border border-surface bg-elevated text-[10px] font-bold text-muted-foreground"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  {["AM", "ZA", "PK"].map((i, idx) => (
                    <div
                      key={i}
                      className={cn(
                        "relative flex aspect-video items-center justify-center rounded-xl border border-border bg-card",
                        idx === 0 && "border-secondary/60",
                      )}
                    >
                      <span className="flex size-11 items-center justify-center rounded-full bg-elevated font-display font-bold text-muted-foreground">
                        {i}
                      </span>
                      {idx === 0 && (
                        <span className="absolute bottom-2 left-2 rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] font-medium text-secondary">
                          speaking
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <Timer className="size-5 text-warning" />
                    <div>
                      <p className="text-xs text-subtle">Focus timer</p>
                      <p className="font-display text-xl font-bold">24:18</p>
                    </div>
                  </div>
                  <div className="min-w-[180px] flex-1">
                    <p className="text-xs text-subtle">Current study goal</p>
                    <p className="mt-0.5 text-[13px] font-medium">Finish graph problem set</p>
                    <div className="mt-2 h-1.5 rounded-full bg-elevated">
                      <div className="h-full w-3/4 rounded-full bg-gradient-ai" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <Brain className="size-4 text-secondary" /> AI assistant
                </div>
                <div className="mt-4 space-y-3 text-[13px] text-muted-foreground">
                  <p className="rounded-lg bg-elevated p-3">
                    Hint: relax edges only when the heap pops a finalised node.
                  </p>
                  <p className="rounded-lg bg-elevated p-3">3 of 4 problems solved · 42 min left</p>
                  <p className="rounded-lg bg-elevated p-3">
                    Revise later: negative-weight edges, Bellman-Ford.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-[13px] font-semibold tracking-wider text-secondary uppercase">
            Features
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold sm:text-[34px]">
            Everything a study session needs, in one room
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="surface-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-elevated">
                  <f.icon className="size-5 text-secondary" />
                </span>
                <h3 className="mt-4 text-[17px] font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-[13px] font-semibold tracking-wider text-secondary uppercase">
            How it works
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-[34px]">Three steps</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="rounded-2xl border border-border bg-surface p-6">
                <span className="font-display text-sm font-bold text-gradient-ai">
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-[17px] font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For students */}
      <section id="students" className="border-t border-border px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-[13px] font-semibold tracking-wider text-secondary uppercase">
              For students
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-[34px]">
              Built around how you actually study
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Late-night problem sets, last-minute revision, a group project where two people do the
              work. StudySync keeps the session structured without making it feel like a lecture.
            </p>
            <div className="mt-6 space-y-3">
              {[
                "Set a goal before the room opens — everyone sees it",
                "Silent co-working mode with cameras on, mics off",
                "Doubt queue so questions don't get lost in chat",
                "Recaps you can revise from, not a 90-minute recording",
              ].map((t) => (
                <div key={t} className="flex gap-3 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  <span className="text-muted-foreground">{t}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { k: "42k", v: "Study hours logged" },
              { k: "1,800+", v: "Active study rooms" },
              { k: "96%", v: "Finish their session goal" },
              { k: "120", v: "Campuses" },
            ].map((s) => (
              <div key={s.k} className="surface-card p-6">
                <p className="font-display text-3xl font-bold text-gradient-ai">{s.k}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{s.v}</p>
              </div>
            ))}
            <div className="surface-card p-6 sm:col-span-2">
              <Users className="size-5 text-secondary" />
              <p className="mt-3 text-sm leading-relaxed">
                “We used to lose the first twenty minutes figuring out what to do. Now the room
                opens with a goal and the recap tells us where we stopped.”
              </p>
              <p className="mt-3 text-xs text-subtle">Meera S. — final year, Computer Science</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-border px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-[13px] font-semibold tracking-wider text-secondary uppercase">
            Pricing
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-[34px]">
            Student pricing, obviously
          </h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={cn(
                  "rounded-2xl border p-6 transition-all duration-200",
                  p.featured
                    ? "border-primary/60 bg-card shadow-[var(--shadow-glow)]"
                    : "border-border bg-surface hover:border-primary/40",
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[17px] font-semibold">{p.name}</h3>
                  {p.featured && (
                    <span className="rounded-full bg-gradient-ai px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                      Popular
                    </span>
                  )}
                </div>
                <p className="mt-4 font-display text-4xl font-bold">{p.price}</p>
                <p className="mt-1 text-xs text-muted-foreground">{p.note}</p>
                <div className="mt-6 space-y-2.5">
                  {p.perks.map((perk) => (
                    <div key={perk} className="flex gap-2.5 text-[13px] text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      {perk}
                    </div>
                  ))}
                </div>
                <Link
                  to="/signup"
                  className={cn(
                    "mt-6 block rounded-xl py-2.5 text-center text-sm font-semibold transition-all duration-200 active:scale-[0.98]",
                    p.featured
                      ? "bg-gradient-ai text-primary-foreground hover:opacity-90"
                      : "border border-border hover:border-primary/50",
                  )}
                >
                  {p.name === "Campus" ? "Talk to us" : "Get started"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <Logo />
          <p className="text-xs text-subtle">
            © {new Date().getFullYear()} StudySync. Built for students.
          </p>
        </div>
      </footer>
    </div>
  );
}
