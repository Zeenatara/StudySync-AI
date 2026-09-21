import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type RoomRow = {
  id: string;
  slug: string;
  name: string;
  subject: string;
  topic: string;
  host_id: string | null;
  host_name: string;
  capacity: number;
  status: string;
  focus_score: number;
  tags: string[];
  starts_at: string | null;
};

export type MemberRow = {
  id: string;
  room_id: string;
  user_id: string;
  display_name: string;
  initials: string;
  role: string;
  muted: boolean;
  camera: boolean;
  hand_raised: boolean;
  joined_at: string;
  left_at: string | null;
};

export type MessageRow = {
  id: string;
  room_id: string;
  user_id: string;
  author_name: string;
  body: string;
  created_at: string;
};

export type RoomStateRow = {
  room_id: string;
  code: string;
  language: string;
  whiteboard_note: string;
  goal: string;
  goal_progress: number;
};

export function statusLabel(room: RoomRow) {
  if (room.status !== "scheduled" || !room.starts_at) return undefined;
  const diff = new Date(room.starts_at).getTime() - Date.now();
  if (diff <= 0) return "Starting now";
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `In ${mins} min`;
  return `In ${Math.round(mins / 60)} h`;
}

/** Rooms list with live member counts. */
export function useRooms() {
  const [rooms, setRooms] = useState<(RoomRow & { members: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("rooms")
      .select("*, room_members(id, left_at)")
      .order("created_at", { ascending: true });
    if (error) setError(error.message);
    else
      setRooms(
        (data ?? []).map((r: any) => ({
          ...(r as RoomRow),
          members: (r.room_members ?? []).filter((m: any) => !m.left_at).length,
        })),
      );
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { rooms, loading, error, reload: load };
}

export function useRoom(slug: string) {
  const [room, setRoom] = useState<(RoomRow & { members: number }) | null>(null);
  const [memberList, setMemberList] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase.from("rooms").select("*").eq("slug", slug).maybeSingle();
    if (!data) {
      setRoom(null);
      setLoading(false);
      return;
    }
    const { data: members } = await supabase
      .from("room_members")
      .select("*")
      .eq("room_id", data.id)
      .is("left_at", null);
    setMemberList((members ?? []) as MemberRow[]);
    setRoom({ ...(data as RoomRow), members: (members ?? []).length });
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  return { room, memberList, loading, reload: load };
}

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "room"
  );
}

export async function createRoom(input: {
  name: string;
  subject: string;
  topic: string;
  capacity: number;
  tags: string[];
  hostId: string;
  hostName: string;
}) {
  const slug = `${slugify(input.name)}-${Math.random().toString(36).slice(2, 6)}`;
  const { data, error } = await supabase
    .from("rooms")
    .insert({
      slug,
      name: input.name,
      subject: input.subject,
      topic: input.topic,
      capacity: input.capacity,
      tags: input.tags,
      host_id: input.hostId,
      host_name: input.hostName,
      status: "live",
    })
    .select()
    .single();
  if (error) throw error;
  await supabase.from("room_state").insert({ room_id: data.id, goal: input.topic });
  return data as RoomRow;
}

/** Everything the live session screen needs, kept in sync over realtime. */
export function useRoomSession(slug: string, me: { id: string; name: string; initials: string } | null) {
  const [room, setRoom] = useState<RoomRow | null>(null);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [state, setState] = useState<RoomStateRow | null>(null);
  const [loading, setLoading] = useState(true);
  const joinedRef = useRef(false);

  useEffect(() => {
    if (!me) return;
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const { data: r } = await supabase.from("rooms").select("*").eq("slug", slug).maybeSingle();
      if (!active || !r) {
        setLoading(false);
        return;
      }
      setRoom(r as RoomRow);

      // Join (or rejoin) the room.
      if (!joinedRef.current) {
        joinedRef.current = true;
        const { data: existing } = await supabase
          .from("room_members")
          .select("id")
          .eq("room_id", r.id)
          .eq("user_id", me.id)
          .is("left_at", null)
          .maybeSingle();
        if (!existing) {
          await supabase.from("room_members").insert({
            room_id: r.id,
            user_id: me.id,
            display_name: me.name,
            initials: me.initials,
            role: r.host_id === me.id ? "Host" : "Member",
          });
        }
      }

      const refreshMembers = async () => {
        const { data } = await supabase
          .from("room_members")
          .select("*")
          .eq("room_id", r.id)
          .is("left_at", null)
          .order("joined_at");
        if (active) setMembers((data ?? []) as MemberRow[]);
      };
      const refreshMessages = async () => {
        const { data } = await supabase
          .from("messages")
          .select("*")
          .eq("room_id", r.id)
          .order("created_at")
          .limit(200);
        if (active) setMessages((data ?? []) as MessageRow[]);
      };
      const refreshState = async () => {
        let { data } = await supabase
          .from("room_state")
          .select("*")
          .eq("room_id", r.id)
          .maybeSingle();
        if (!data) {
          const inserted = await supabase
            .from("room_state")
            .insert({ room_id: r.id, goal: r.topic })
            .select()
            .maybeSingle();
          data = inserted.data;
        }
        if (active && data) setState(data as RoomStateRow);
      };

      await Promise.all([refreshMembers(), refreshMessages(), refreshState()]);
      if (active) setLoading(false);

      channel = supabase
        .channel(`room-${r.id}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "room_members", filter: `room_id=eq.${r.id}` },
          () => void refreshMembers(),
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages", filter: `room_id=eq.${r.id}` },
          (payload) =>
            setMessages((prev) =>
              prev.some((m) => m.id === (payload.new as MessageRow).id)
                ? prev
                : [...prev, payload.new as MessageRow],
            ),
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "room_state", filter: `room_id=eq.${r.id}` },
          (payload) => setState(payload.new as RoomStateRow),
        )
        .subscribe();
    })();

    return () => {
      active = false;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [slug, me?.id, me?.name, me?.initials]);

  return { room, members, messages, state, loading, setState };
}

export async function sendMessage(roomId: string, me: { id: string; name: string }, body: string) {
  await supabase
    .from("messages")
    .insert({ room_id: roomId, user_id: me.id, author_name: me.name, body });
}

export async function patchMember(roomId: string, userId: string, patch: Partial<MemberRow>) {
  await supabase
    .from("room_members")
    .update(patch)
    .eq("room_id", roomId)
    .eq("user_id", userId)
    .is("left_at", null);
}

export async function patchRoomState(roomId: string, patch: Partial<RoomStateRow>, userId: string) {
  await supabase
    .from("room_state")
    .update({ ...patch, updated_by: userId, updated_at: new Date().toISOString() })
    .eq("room_id", roomId);
}

export async function leaveRoom(opts: {
  roomId: string;
  userId: string;
  subject: string;
  topic: string;
  minutes: number;
  focusScore: number;
  startedAt: string;
}) {
  await supabase
    .from("room_members")
    .update({ left_at: new Date().toISOString() })
    .eq("room_id", opts.roomId)
    .eq("user_id", opts.userId)
    .is("left_at", null);
  if (opts.minutes >= 1) {
    await supabase.from("study_sessions").insert({
      user_id: opts.userId,
      room_id: opts.roomId,
      subject: opts.subject,
      topic: opts.topic,
      minutes: opts.minutes,
      focus_score: opts.focusScore,
      started_at: opts.startedAt,
      ended_at: new Date().toISOString(),
    });
  }
}
