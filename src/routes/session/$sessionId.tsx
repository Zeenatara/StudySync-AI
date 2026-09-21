import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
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
  Loader2,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { LogoMark as _Logo } from "@/components/Logo";
import { useAuth, initialsOf } from "@/hooks/useAuth";
import {
  leaveRoom,
  patchMember,
  patchRoomState,
  sendMessage,
  useRoomSession,
  type MemberRow,
  type MessageRow,
  type RoomStateRow,
} from "@/lib/rooms";
import { askRoomAssistant } from "@/lib/room-ai.functions";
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
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const me = useMemo(() => {
    if (!user) return null;
    const name = profile?.full_name ?? user.email?.split("@")[0] ?? "Student";
    return { id: user.id, name, initials: profile?.initials ?? initialsOf(name) };
  }, [user, profile]);

  const { room, members, messages, state, loading } = useRoomSession(sessionId, me);

  const [panel, setPanel] = useState<Panel>("chat");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [hand, setHand] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(25 * 60);
  const [leaving, setLeaving] = useState(false);

  const startedAtRef = useRef(new Date().toISOString());
  const elapsedRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const shareStreamRef = useRef<MediaStream | null>(null);

  // Camera + microphone
  useEffect(() => {
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        camStreamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (!cancelled) setMediaError("Camera and mic blocked — allow access in your browser.");
      });
    return () => {
      cancelled = true;
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      shareStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Timers
  useEffect(() => {
    const t = setInterval(() => {
      elapsedRef.current += 1;
      if (running) setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    camStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = next));
    if (room && me) void patchMember(room.id, me.id, { muted: !next });
  };

  const toggleCam = () => {
    const next = !camOn;
    setCamOn(next);
    camStreamRef.current?.getVideoTracks().forEach((t) => (t.enabled = next));
    if (room && me) void patchMember(room.id, me.id, { camera: next });
  };

  const toggleHand = () => {
    const next = !hand;
    setHand(next);
    if (room && me) void patchMember(room.id, me.id, { hand_raised: next });
  };

  const toggleShare = async () => {
    if (sharing) {
      shareStreamRef.current?.getTracks().forEach((t) => t.stop());
      shareStreamRef.current = null;
      setSharing(false);
      if (videoRef.current) videoRef.current.srcObject = camStreamRef.current;
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      shareStreamRef.current = stream;
      setSharing(true);
      if (videoRef.current) videoRef.current.srcObject = stream;
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        setSharing(false);
        shareStreamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = camStreamRef.current;
      });
    } catch {
      setMediaError("Screen sharing was cancelled or blocked.");
    }
  };

  const handleLeave = async () => {
    if (!room || !me) {
      void navigate({ to: "/dashboard" });
      return;
    }
    setLeaving(true);
    try {
      await leaveRoom({
        roomId: room.id,
        userId: me.id,
        subject: room.subject,
        topic: room.topic,
        minutes: Math.round(elapsedRef.current / 60),
        focusScore: room.focus_score || 80,
        startedAt: startedAtRef.current,
      });
    } finally {
      void navigate({ to: "/dashboard" });
    }
  };

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  if (!authLoading && !user) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <LogoMark className="size-10" />
        <p className="text-sm text-muted-foreground">Sign in to join this study room.</p>
        <Link
          to="/login"
          className="rounded-lg bg-gradient-ai px-4 py-2 text-[13px] font-semibold text-primary-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (loading || authLoading || !room) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const others = members.filter((m) => m.user_id !== me?.id);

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
            <div
              className={cn(
                "relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border bg-card",
                micOn ? "border-secondary/70 shadow-[var(--shadow-glow)]" : "border-border",
              )}
            >
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={cn(
                  "size-full object-cover",
                  camOn || sharing ? "opacity-100" : "opacity-0",
                )}
              />
              {!camOn && !sharing && (
                <div className="absolute flex flex-col items-center gap-2 text-subtle">
                  <VideoOff className="size-5" />
                  <span className="text-xs">{mediaError ? "No camera" : "Camera off"}</span>
                </div>
              )}
              <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-background/70 px-2.5 py-1.5 backdrop-blur-sm">
                <span className="truncate text-xs font-medium">
                  {me?.name ?? "You"} {sharing ? "· sharing" : "(you)"}
                </span>
                {micOn ? (
                  <Mic className="size-3.5 text-success" />
                ) : (
                  <MicOff className="size-3.5 text-danger" />
                )}
              </div>
            </div>

            {others.map((p) => (
              <div
                key={p.id}
                className={cn(
                  "relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border bg-card",
                  p.hand_raised ? "border-secondary/70 shadow-[var(--shadow-glow)]" : "border-border",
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
                  <span className="truncate text-xs font-medium">
                    {p.display_name}
                    {p.hand_raised ? " ✋" : ""}
                  </span>
                  {p.muted ? (
                    <MicOff className="size-3.5 text-danger" />
                  ) : (
                    <Mic className="size-3.5 text-success" />
                  )}
                </div>
              </div>
            ))}
          </div>

          {mediaError && (
            <p className="mt-3 text-center text-xs text-warning">{mediaError}</p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-border bg-surface p-3">
            <ControlButton active={micOn} onClick={toggleMic} label="Mic">
              {micOn ? <Mic className="size-[18px]" /> : <MicOff className="size-[18px]" />}
            </ControlButton>
            <ControlButton active={camOn} onClick={toggleCam} label="Camera">
              {camOn ? <VideoIcon className="size-[18px]" /> : <VideoOff className="size-[18px]" />}
            </ControlButton>
            <ControlButton active={!sharing} onClick={() => void toggleShare()} label="Share screen">
              <MonitorUp className="size-[18px]" />
            </ControlButton>
            <ControlButton active={hand} onClick={toggleHand} label="Raise hand">
              <Hand className="size-[18px]" />
            </ControlButton>
            <button
              onClick={() => void handleLeave()}
              disabled={leaving}
              className="ml-2 flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-[13px] font-semibold text-foreground transition-all duration-200 hover:opacity-90 disabled:opacity-60"
            >
              {leaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <PhoneOff className="size-4" />
              )}{" "}
              Leave
            </button>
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
            {panel === "chat" && me && (
              <ChatPanel roomId={room.id} me={me} messages={messages} />
            )}
            {panel === "whiteboard" && me && (
              <WhiteboardPanel roomId={room.id} me={me} state={state} />
            )}
            {panel === "code" && me && <CodePanel roomId={room.id} me={me} state={state} />}
            {panel === "ai" && me && <AiPanel roomId={room.id} me={me} state={state} />}
            {panel === "people" && <PeoplePanel members={members} meId={me?.id} />}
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

type Me = { id: string; name: string; initials: string };

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function ChatPanel({
  roomId,
  me,
  messages,
}: {
  roomId: string;
  me: Me;
  messages: MessageRow[];
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3">
        {messages.length === 0 && (
          <p className="text-[13px] text-subtle">No messages yet. Say hello to the room.</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className="rounded-xl border border-border bg-card p-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold">
                {m.user_id === me.id ? "You" : m.author_name}
              </span>
              <span className="text-[11px] text-subtle">{timeOf(m.created_at)}</span>
            </div>
            <p className="mt-1 text-[13px] whitespace-pre-wrap text-muted-foreground">{m.body}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body || sending) return;
          setSending(true);
          setText("");
          await sendMessage(roomId, me, body);
          setSending(false);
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

function WhiteboardPanel({
  roomId,
  me,
  state,
}: {
  roomId: string;
  me: Me;
  state: RoomStateRow | null;
}) {
  const tools = ["Pen", "Eraser", "Clear"] as const;
  const [tool, setTool] = useState<(typeof tools)[number]>("Pen");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [note, setNote] = useState(state?.whiteboard_note ?? "");
  const typing = useRef(false);

  useEffect(() => {
    if (!typing.current) setNote(state?.whiteboard_note ?? "");
  }, [state?.whiteboard_note]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const stroke = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (tool === "Eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = 22;
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#7C5CFF";
      }
    },
    [tool],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {tools.map((t) => (
          <button
            key={t}
            onClick={() => {
              if (t === "Clear") {
                const c = canvasRef.current;
                c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
                return;
              }
              setTool(t);
            }}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-[13px] transition-all duration-200",
              tool === t
                ? "border-primary/60 bg-elevated"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <canvas
        ref={canvasRef}
        width={640}
        height={640}
        onPointerDown={(e) => {
          const ctx = canvasRef.current?.getContext("2d");
          if (!ctx) return;
          drawing.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          stroke(ctx);
          const p = pos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = canvasRef.current?.getContext("2d");
          if (!ctx) return;
          const p = pos(e);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }}
        onPointerUp={() => {
          drawing.current = false;
        }}
        className="aspect-square w-full touch-none rounded-xl border border-dashed border-border bg-card bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:16px_16px]"
      />
      <textarea
        value={note}
        onFocus={() => (typing.current = true)}
        onBlur={() => (typing.current = false)}
        onChange={(e) => {
          setNote(e.target.value);
          void patchRoomState(roomId, { whiteboard_note: e.target.value }, me.id);
        }}
        rows={3}
        placeholder="Shared board note — everyone in the room sees this"
        className="w-full resize-none rounded-xl border border-border bg-card p-3 text-[13px] outline-none placeholder:text-subtle focus:border-primary/70"
      />
      <p className="text-xs text-subtle">Board notes sync to everyone in the room.</p>
    </div>
  );
}

const languages = ["JavaScript", "Python 3"];

function CodePanel({ roomId, me, state }: { roomId: string; me: Me; state: RoomStateRow | null }) {
  const [code, setCode] = useState(state?.code ?? "");
  const [language, setLanguage] = useState(state?.language ?? "JavaScript");
  const [output, setOutput] = useState<{ ok: boolean; text: string } | null>(null);
  const typing = useRef(false);

  useEffect(() => {
    if (!typing.current) {
      setCode(state?.code ?? "");
      setLanguage(state?.language ?? "JavaScript");
    }
  }, [state?.code, state?.language]);

  const run = () => {
    if (language !== "JavaScript") {
      setOutput({
        ok: false,
        text: `Running ${language} needs an external code runner. Switch to JavaScript to run here.`,
      });
      return;
    }
    const logs: string[] = [];
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function("console", code);
      fn({
        log: (...args: unknown[]) =>
          logs.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" ")),
        error: (...args: unknown[]) => logs.push(String(args.join(" "))),
      });
      setOutput({ ok: true, text: logs.join("\n") || "Ran with no output." });
    } catch (err) {
      setOutput({ ok: false, text: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            void patchRoomState(roomId, { language: e.target.value }, me.id);
          }}
          className="rounded-lg border border-border bg-card px-2.5 py-1 text-[13px] text-muted-foreground outline-none"
        >
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <button
          onClick={run}
          className="rounded-lg bg-gradient-ai px-3 py-1.5 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90"
        >
          Run
        </button>
      </div>
      <textarea
        value={code}
        spellCheck={false}
        onFocus={() => (typing.current = true)}
        onBlur={() => (typing.current = false)}
        onChange={(e) => {
          setCode(e.target.value);
          void patchRoomState(roomId, { code: e.target.value }, me.id);
        }}
        rows={14}
        placeholder="// Shared code pad — everyone in the room types here"
        className="w-full resize-y overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-[12.5px] leading-relaxed text-muted-foreground outline-none placeholder:text-subtle focus:border-primary/70"
      />
      <div className="rounded-xl border border-border bg-card p-3">
        <p className="text-xs font-semibold tracking-wider text-subtle uppercase">Output</p>
        <p
          className={cn(
            "mt-1.5 font-mono text-[12.5px] whitespace-pre-wrap",
            output?.ok === false ? "text-danger" : "text-success",
          )}
        >
          {output?.text ?? "Run the pad to see output."}
        </p>
      </div>
      <p className="text-xs text-subtle">Edits sync live to everyone in the room.</p>
    </div>
  );
}

function AiPanel({ roomId, me, state }: { roomId: string; me: Me; state: RoomStateRow | null }) {
  const ask = useServerFn(askRoomAssistant);
  const mutation = useMutation({
    mutationFn: (prompt: string) => ask({ data: { prompt, roomId } }),
  });
  const [goal, setGoal] = useState(state?.goal ?? "");
  const typing = useRef(false);

  useEffect(() => {
    if (!typing.current) setGoal(state?.goal ?? "");
  }, [state?.goal]);

  const progress = state?.goal_progress ?? 0;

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
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(p)}
          className="w-full rounded-xl border border-border bg-card p-3 text-left text-[13px] transition-all duration-200 hover:border-primary/50 disabled:opacity-60"
        >
          {p}
        </button>
      ))}

      {mutation.isPending && (
        <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Thinking about this room…
        </div>
      )}
      {mutation.isError && (
        <p className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-[13px] text-danger">
          {(mutation.error as Error).message}
        </p>
      )}
      {mutation.data && (
        <div className="rounded-xl border border-border bg-card p-4 text-[13px] whitespace-pre-wrap text-muted-foreground">
          {mutation.data.text}
        </div>
      )}

      <div className="rounded-xl border border-border bg-elevated p-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-subtle uppercase">
          <Target className="size-3.5" /> Room goal
        </div>
        <input
          value={goal}
          onFocus={() => (typing.current = true)}
          onBlur={() => (typing.current = false)}
          onChange={(e) => {
            setGoal(e.target.value);
            void patchRoomState(roomId, { goal: e.target.value }, me.id);
          }}
          placeholder="Set what this room is working on"
          className="mt-1.5 w-full bg-transparent text-[13px] font-medium outline-none placeholder:text-subtle"
        />
        <button
          type="button"
          aria-label="Set goal progress"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
            void patchRoomState(roomId, { goal_progress: Math.max(0, Math.min(100, pct)) }, me.id);
          }}
          className="mt-2 block h-1.5 w-full rounded-full bg-card"
        >
          <span
            className="block h-full rounded-full bg-gradient-ai"
            style={{ width: `${progress}%` }}
          />
        </button>
        <p className="mt-1.5 text-[11px] text-subtle">{progress}% — tap the bar to update</p>
      </div>
    </div>
  );
}

function PeoplePanel({ members, meId }: { members: MemberRow[]; meId?: string | undefined }) {
  return (
    <div className="space-y-3">
      {members.map((p) => (
        <div
          key={p.id}
          className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-elevated text-xs font-bold">
            {p.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">
              {p.display_name}
              {p.user_id === meId ? " (you)" : ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {p.role}
              {p.hand_raised ? " · hand raised" : ""}
            </p>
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
