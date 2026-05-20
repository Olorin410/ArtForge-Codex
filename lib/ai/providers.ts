import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import { generateFallback } from "@/lib/fallback-generator";
import type { GeneratedPlan, GenerateRequest } from "@/lib/types";

type ProviderName = "openai" | "anthropic" | "gemini" | "local";

const systemPrompt = `You generate practical drawing training prompts for ArtForge.
Return only valid JSON with: title, prompt, skillFocus, timeLimit, steps, doneCondition, tags, referenceSuggestion.
Keep outputs practical and drawable. Avoid vague inspiration. Always include a clear done condition.
Match energy and time. Favor deliberate practice and short, actionable skill-building.`;

function resolveProvider(): ProviderName {
  const requested = process.env.AI_PROVIDER?.toLowerCase();
  if (requested === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if ((requested === "anthropic" || requested === "claude") && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if ((requested === "gemini" || requested === "google") && process.env.GEMINI_API_KEY) return "gemini";
  if (requested === "local") return "local";
  if (!requested) {
    if (process.env.OPENAI_API_KEY) return "openai";
    if (process.env.ANTHROPIC_API_KEY) return "anthropic";
    if (process.env.GEMINI_API_KEY) return "gemini";
  }
  return "local";
}

function promptFor(input: GenerateRequest) {
  return JSON.stringify(
    {
      generationType: input.generationType,
      timeAvailable: input.timeAvailable ?? 20,
      energyLevel: input.energyLevel ?? "Medium",
      sessionType: input.sessionType ?? "Quick Rep",
      skillFocus: input.skillFocus ?? "Gesture",
      preferredThemes: input.preferredThemes ?? [],
      currentGoal: input.currentGoal ?? "Improve drawing consistency",
      previousSessions: (input.previousSessions ?? []).slice(0, 5).map((session) => ({
        date: session.date,
        skillFocus: session.skillFocus,
        sessionType: session.sessionType,
        repeatNext: session.repeatNext
      }))
    },
    null,
    2
  );
}

function parsePlan(text: string, input: GenerateRequest): GeneratedPlan {
  const match = text.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(match ? match[0] : text) as Partial<GeneratedPlan>;
  const fallback = generateFallback(input);
  return {
    title: parsed.title || fallback.title,
    prompt: parsed.prompt || fallback.prompt,
    skillFocus: parsed.skillFocus || input.skillFocus || fallback.skillFocus,
    timeLimit: Number(parsed.timeLimit || input.timeAvailable || fallback.timeLimit),
    sessionType: input.sessionType,
    steps: Array.isArray(parsed.steps) && parsed.steps.length ? parsed.steps : fallback.steps,
    doneCondition: parsed.doneCondition || fallback.doneCondition,
    tags: Array.isArray(parsed.tags) ? parsed.tags : fallback.tags,
    referenceSuggestion: parsed.referenceSuggestion || fallback.referenceSuggestion
  };
}

async function withOpenAI(input: GenerateRequest) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.75,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: promptFor(input) }
    ],
    response_format: { type: "json_object" }
  });
  return parsePlan(response.choices[0]?.message?.content ?? "{}", input);
}

async function withAnthropic(input: GenerateRequest) {
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const response = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
    max_tokens: 900,
    temperature: 0.75,
    system: systemPrompt,
    messages: [{ role: "user", content: promptFor(input) }]
  });
  const text = response.content.map((part) => (part.type === "text" ? part.text : "")).join("");
  return parsePlan(text, input);
}

async function withGemini(input: GenerateRequest) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-1.5-flash" });
  const response = await model.generateContent(`${systemPrompt}\n\n${promptFor(input)}`);
  return parsePlan(response.response.text(), input);
}

export async function generateWithProvider(input: GenerateRequest) {
  const provider = resolveProvider();
  try {
    if (provider === "openai") return { provider, plan: await withOpenAI(input) };
    if (provider === "anthropic") return { provider, plan: await withAnthropic(input) };
    if (provider === "gemini") return { provider, plan: await withGemini(input) };
  } catch (error) {
    console.error("AI generation failed, using local fallback", error);
  }
  return { provider: "local" as const, plan: generateFallback(input) };
}
