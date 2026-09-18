import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Mic,
  MicOff,
  VideoIcon,
  VideoOff,
  MonitorUp,
  PhoneOff,
  Hand,
  MessageSquare,
  PenTool,
  Code2,
  Sparkles,
  Users,
  Send,
  Play,
  Pause,
  Target,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { chatMessages, participants, rooms } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/session/$sessionId")({
  head: () => ({
    meta: [
      { title: "Live study session — StudySync" },
      {
        name: "description",
        content:
          "The StudySync session workspace: video tiles, shared whiteboard, code pad, chat and the AI study assistant.",
      },
      { property: "og:title", content: "Live study session — StudySync" },
      {
        property: "og:description",
        content: "Video, whiteboard, code pad and AI assistant in one workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SessionPage,
});

type Panel = "chat" | "whiteboard" | "code" | "ai" | "people";

const tabs: { id: Panel; label: string; icon: typeof Mic }[] = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "whiteboard", label: "Whiteboard", icon: PenTool },
  { id: "code", label: "Code pad", icon: Code2 },
  { id: "ai", label: "AI assistant", icon: Sparkles },
  { id: "people", label: "People", icon: Users },
];

function SessionPage() {
  const { sessionId } = Route.useParams();
  const room = rooms.find((r) => r.id === sessionId) ?? rooms[0]!;
  const [panel, setPanel] = useState<Panel>("chat");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [hand, setHand] = useState(false);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(25 * 60);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-3">
        <LogoMark className="size-8" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{room.name}</p>
          <p className="truncate text-xs text-muted-foreground">{room.topic}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
            <span className="font-display text-sm font-bold tabular-nums">{mmss}</span>
            <button
              onClick={() => setRunning((r) => !r)}
              className="text-muted-foreground transition-all duration-200 hover:text-foreground"
              aria-label={running ? "Pause timer" : "Start timer"}
            >
              {running ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
          </div>
          <span className="hidden items-center gap-2 rounded-lg bg-success/15 px-2.5 py-1.5 text-[11px] font-semibold text-success sm:flex">
            <span className="size-1.5 rounded-full bg-success" /> Recording insights
          </span>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Stage */}
        <div className="flex min-h-0 flex-1 flex-col p-4">
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-3 overflow-auto lg:grid-cols-3">
            {participants.map((p) => (
              <div
                key={p.id}
                className={cn(
                  "relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border bg-card",
                  p.speaking ? "border-secondary/70 shadow-[var(--shadow-glow)]" : "border-border",
                )}
              >
                {p.camera ? (
                  <span className="flex size-14 items-center justify-center rounded-full bg-elevated font-display text-lg font-bold text-muted-foreground">
                    {p.initials}
                  </span>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-subtle">
                    <VideoOff className="size-5" />
                    <span className="text-xs">Camera off</span>
                  </div>
                )}
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-background/70 px-2.5 py-1.5 backdrop-blur-sm">
                  <span className="truncate text-xs font-medium">{p.name}</span>
                  {p.muted ? (
                    <MicOff className="size-3.5 text-danger" />
                  ) : (
                    <Mic className="size-3.5 text-success" />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-border bg-surface p-3">
            <ControlButton active={micOn} onClick={() => setMicOn((v) => !v)} label="Mic">
              {micOn ? <Mic className="size-[18px]" /> : <MicOff className="size-[18px]" />}
            </ControlButton>
            <ControlButton active={camOn} onClick={() => setCamOn((v) => !v)} label="Camera">
              {camOn ? <VideoIcon className="size-[18px]" /> : <VideoOff className="size-[18px]" />}
            </ControlButton>
            <ControlButton active onClick={() => {}} label="Share screen">
              <MonitorUp className="size-[18px]" />
            </ControlButton>
            <ControlButton active={hand} onClick={() => setHand((v) => !v)} label="Raise hand">
              <Hand className="size-[18px]" />
            </ControlButton>
            <Link
              to="/dashboard"
              className="ml-2 flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-[13px] font-semibold text-foreground transition-all duration-200 hover:opacity-90"
            >
              <PhoneOff className="size-4" /> Leave
            </Link>
          </div>
        </div>

        {/* Side panel */}
        <aside className="flex w-full min-h-0 flex-col border-t border-border bg-surface lg:w-[380px] lg:border-t-0 lg:border-l">
          <div className="flex gap-1 overflow-x-auto border-b border-border p-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setPanel(t.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-200",
                  panel === t.id
                    ? "bg-elevated text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <t.icon className="size-4" /> {t.label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-4">
            {panel === "chat" && <ChatPanel />}
            {panel === "whiteboard" && <WhiteboardPanel />}
            {panel === "code" && <CodePanel />}
            {panel === "ai" && <AiPanel />}
            {panel === "people" && <PeoplePanel />}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ControlButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn(
        "rounded-xl border p-2.5 transition-all duration-200 active:scale-95",
        active
          ? "border-border bg-card text-foreground hover:border-primary/50"
          : "border-transparent bg-destructive/15 text-destructive",
      )}
    >
      {children}
    </button>
  );
}

function ChatPanel() {
  const [messages, setMessages] = useState(chatMessages);
  const [text, setText] = useState("");
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className="rounded-xl border border-border bg-card p-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold">{m.author}</span>
              <span className="text-[11px] text-subtle">{m.time}</span>
            </div>
            <p className="mt-1 text-[13px] text-muted-foreground">{m.text}</p>
          </div>
        ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setMessages((m) => [
            ...m,
            { id: crypto.randomUUID(), author: "You", time: "now", text: text.trim() },
          ]);
          setText("");
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message the room"
          className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-[13px] outline-none transition-all duration-200 placeholder:text-subtle focus:border-primary/70"
        />
        <button className="rounded-lg bg-gradient-ai px-3 text-primary-foreground transition-all duration-200 hover:opacity-90">
          <Send className="size-4" />
        </button>
      </form>
    </div>
  );
}

function WhiteboardPanel() {
  const tools = ["Pen", "Eraser", "Shape", "Text", "Sticky"];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {tools.map((t, i) => (
          <button
            key={t}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-[13px] transition-all duration-200",
              i === 0
                ? "border-primary/60 bg-elevated"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-border bg-card bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:16px_16px]">
        <p className="max-w-[200px] text-center text-[13px] text-subtle">
          Shared canvas — 3 people sketching the Dijkstra trace
        </p>
      </div>
      <p className="text-xs text-subtle">Canvas syncs to everyone in the room.</p>
    </div>
  );
}

function CodePanel() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="rounded-lg border border-border px-2.5 py-1 text-[13px] text-muted-foreground">
          Python 3
        </span>
        <button className="rounded-lg bg-gradient-ai px-3 py-1.5 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90">
          Run
        </button>
      </div>
      <pre className="overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-[12.5px] leading-relaxed text-muted-foreground">
        {`import heapq

def dijkstra(graph, src):
    dist = {n: float("inf") for n in graph}
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in graph[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist`}
      </pre>
      <div className="rounded-xl border border-border bg-card p-3">
        <p className="text-xs font-semibold tracking-wider text-subtle uppercase">Output</p>
        <p className="mt-1.5 font-mono text-[12.5px] text-success">
          {`{'A': 0, 'B': 3, 'C': 7, 'D': 9}`}
        </p>
      </div>
      <p className="text-xs text-subtle">Editing live with Arnav M.</p>
    </div>
  );
}

function AiPanel() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <Sparkles className="size-4 text-secondary" /> Study assistant
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          Ask for a hint, a simpler explanation, or flashcards from what the room covered.
        </p>
      </div>
      {[
        "Give a hint, not the answer",
        "Explain this like I'm new to graphs",
        "Make 5 flashcards from this session",
        "Summarise the last 20 minutes",
      ].map((p) => (
        <button
          key={p}
          className="w-full rounded-xl border border-border bg-card p-3 text-left text-[13px] transition-all duration-200 hover:border-primary/50"
        >
          {p}
        </button>
      ))}
      <div className="rounded-xl border border-border bg-elevated p-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-subtle uppercase">
          <Target className="size-3.5" /> Room goal
        </div>
        <p className="mt-1.5 text-[13px] font-medium">Finish the graph problem set</p>
        <div className="mt-2 h-1.5 rounded-full bg-card">
          <div className="h-full w-3/4 rounded-full bg-gradient-ai" />
        </div>
      </div>
    </div>
  );
}

function PeoplePanel() {
  return (
    <div className="space-y-3">
      {participants.map((p) => (
        <div
          key={p.id}
          className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-elevated text-xs font-bold">
            {p.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{p.name}</p>
            <p className="text-xs text-muted-foreground">{p.role}</p>
          </div>
          {p.muted ? (
            <MicOff className="size-4 text-subtle" />
          ) : (
            <Mic className="size-4 text-success" />
          )}
        </div>
      ))}
    </div>
  );
}
