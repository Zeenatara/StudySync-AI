import { createServerFn } from "@tanstack/react-start";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output, NoObjectGeneratedError } from "ai";
import { z } from "zod";
import { createLovableAiGatewayRunIdFetch } from "./ai-gateway.server";

export const StudyPlanInput = z.object({
  subjects: z.array(z.string()).min(1),
  goals: z.array(z.string()),
  goalNotes: z.string(),
  availableDays: z.array(z.string()).min(1),
  timeOfDay: z.array(z.string()),
  hoursPerWeek: z.number().min(1).max(60),
  sessionLength: z.string(),
  studyStyle: z.array(z.string()),
  examDate: z.string(),
});

export type StudyPlanInputType = z.infer<typeof StudyPlanInput>;

const planSchema = z.object({
  title: z.string(),
  summary: z.string(),
  weeklyFocus: z.array(
    z.object({
      subject: z.string(),
      hours: z.number(),
      why: z.string(),
    }),
  ),
  sessions: z.array(
    z.object({
      day: z.string(),
      time: z.string(),
      subject: z.string(),
      activity: z.string(),
      durationMinutes: z.number(),
    }),
  ),
  milestones: z.array(z.string()),
  tips: z.array(z.string()),
});

export type StudyPlan = z.infer<typeof planSchema>;

export const generateStudyPlan = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => StudyPlanInput.parse(input))
  .handler(async ({ data }): Promise<StudyPlan> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI is not configured for this app yet.");

    const runIdFetch = createLovableAiGatewayRunIdFetch();
    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });

    const prompt = [
      "Create a personalised weekly study plan for a student.",
      `Subjects: ${data.subjects.join(", ")}`,
      `Goals: ${data.goals.join(", ") || "not specified"}`,
      `Extra goal notes: ${data.goalNotes || "none"}`,
      `Available days: ${data.availableDays.join(", ")}`,
      `Preferred time of day: ${data.timeOfDay.join(", ") || "flexible"}`,
      `Weekly study budget: ${data.hoursPerWeek} hours`,
      `Preferred session length: ${data.sessionLength}`,
      `Study preferences: ${data.studyStyle.join(", ") || "no strong preference"}`,
      `Target date / exam: ${data.examDate || "none given"}`,
      "",
      "Rules: spread the weekly hours across the available days only, never exceed the weekly budget,",
      "keep each session close to the preferred session length, and include short breaks in the activity text.",
      "Give at most 10 sessions, at most 5 milestones and at most 5 tips. Keep every sentence under 200 characters.",
    ].join("\n");

    try {
      const result = streamText({
        model: lovable.responses("openai/gpt-6-astra"),
        output: Output.object({ schema: planSchema }),
        prompt,
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            reasoningSummary: "auto",
            store: false,
            include: ["reasoning.encrypted_content"],
          },
        },
      });

      const plan = await result.output;
      return {
        ...plan,
        sessions: plan.sessions.slice(0, 10),
        milestones: plan.milestones.slice(0, 5),
        tips: plan.tips.slice(0, 5),
      };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        throw new Error("The plan came back in an unexpected shape. Please try again.");
      }
      throw error;
    }
  });
