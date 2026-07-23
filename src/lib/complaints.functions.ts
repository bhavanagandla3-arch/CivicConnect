import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// AI classification via Lovable AI Gateway. Returns suggested category slug,
// priority, department name and a short summary. Public endpoint — safe because
// it returns only suggestions based on user-supplied text.

const CATEGORIES = ["roads", "water", "drainage", "garbage", "electricity", "streetlight", "health", "other"] as const;
const PRIORITIES = ["low", "medium", "high", "critical"] as const;

const Input = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
});

const Output = z.object({
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  department: z.string(),
  summary: z.string(),
});

export const classifyComplaint = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const system = `You are an assistant for a village complaint portal in rural India.
Classify the complaint into ONE of these categories: ${CATEGORIES.join(", ")}.
Pick priority from: ${PRIORITIES.join(", ")} (use "critical" only for danger to life).
Pick department from: Public Works, Water Supply, Sanitation, Electricity, Health, General.
Reply ONLY with JSON: {"category":"...","priority":"...","department":"...","summary":"one short sentence"}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: system },
          { role: "user", content: `Title: ${data.title}\n\nDescription: ${data.description}` },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429) throw new Error("AI rate limit exceeded. Please try again shortly.");
      if (res.status === 402) throw new Error("AI credits exhausted. Please contact the administrator.");
      throw new Error(`AI gateway error ${res.status}: ${text.slice(0, 200)}`);
    }

    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content ?? "{}";
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { category: "other", priority: "medium", department: "General", summary: data.title };
    }
    return Output.parse(parsed);
  });