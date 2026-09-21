import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const inputSchema = z.object({
  prompt: z.string().min(3).max(200),
  roomId: z.string().uuid(),
});

export const askRoomAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data, context }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured for this app yet.");

    const { supabase } = context;
    const [{ data: room }, { data: messages }, { data: state }] = await Promise.all([
      supabase.from("rooms").select("name, subject, topic").eq("id", data.roomId).maybeSingle(),
      supabase
        .from("messages")
        .select("author_name, body")
        .eq("room_id", data.roomId)
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("room_state")
        .select("code, language, whiteboard_note, goal")
        .eq("room_id", data.roomId)
        .maybeSingle(),
    ]);

    const transcript = (messages ?? [])
      .reverse()
      .map((m) => `${m.author_name}: ${m.body}`)
      .join("\n")
      .slice(0, 6000);

    const lovable = createOpenAI({
      apiKey,
      baseURL: "https://ai.gateway.lovable.dev/v1",
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "ai-sdk" },
    });

    const { text } = await generateText({
      model: lovable("openai/gpt-6-astra"),
      prompt: [
        `You are the study assistant inside a live student study room.`,
        `Room: ${room?.name ?? "Study room"} — ${room?.subject ?? ""} — ${room?.topic ?? ""}`,
        `Room goal: ${state?.goal ?? "not set"}`,
        `Shared ${state?.language ?? "code"} pad:\n${(state?.code ?? "").slice(0, 3000) || "(empty)"}`,
        `Whiteboard note: ${state?.whiteboard_note || "(empty)"}`,
        `Recent chat:\n${transcript || "(no messages yet)"}`,
        ``,
        `Student request: ${data.prompt}`,
        `Answer in under 140 words, plain text, no markdown headings. Be concrete and use the room context.`,
      ].join("\n"),
    });

    return { text: text.trim() };
  });
