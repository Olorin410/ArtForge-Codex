import { themes } from "@/lib/constants";
import type { GeneratedPlan, GenerateRequest, Idea } from "@/lib/types";

const subjects = ["apprentice blacksmith", "travel-worn ranger", "orbital mechanic", "viking scout", "market vendor", "small creature", "field medic"];
const actions = ["repairing gear", "crossing a bridge", "packing supplies", "resting after travel", "studying a strange object", "tracking footprints"];
const places = ["foggy trail", "workshop corner", "industrial airlock", "mountain pass", "cozy kitchen", "forest camp", "ruined gate"];
const moods = ["focused", "quiet", "tense", "weathered", "curious", "warm"];

function pick<T>(items: T[], seed = Date.now()) {
  return items[Math.abs(seed) % items.length];
}

function stepsFor(skillFocus: string, minutes: number) {
  const warmup = minutes <= 20 ? "Spend 2 minutes on tiny thumbnails." : "Spend 5 minutes on thumbnails and simple shapes.";
  const map: Record<string, string> = {
    Hands: "Block palms as boxes, fingers as cylinders, then clarify the gesture.",
    Gesture: "Push the main line of action before adding structure.",
    Perspective: "Place a horizon line and keep forms tied to simple boxes.",
    Value: "Use only 3 values: light, middle, dark.",
    Color: "Choose 3 colors before drawing and stay inside that palette.",
    Anatomy: "Mark ribcage, pelvis, and limb cylinders before details.",
    Heads: "Build with a ball, jaw wedge, center line, and brow line.",
    "Clothing/Folds": "Draw the body form first, then add folds from tension points.",
    Animals: "Start with torso, head, and limb masses before texture.",
    Environments: "Separate foreground, middle ground, and background.",
    Props: "Use box, cylinder, and wedge construction before details."
  };
  return [
    warmup,
    map[skillFocus] ?? "Use simple forms first, then add only the most important details.",
    "Stop when the done condition is met, even if it feels unfinished."
  ];
}

export function generateFallback(input: GenerateRequest): GeneratedPlan {
  const timeLimit = input.timeAvailable ?? 20;
  const skillFocus = input.skillFocus || "Gesture";
  const theme = pick(input.preferredThemes?.length ? input.preferredThemes : themes, timeLimit + skillFocus.length);
  const lowEnergy = input.energyLevel === "Low";
  const count = timeLimit <= 10 ? 4 : timeLimit <= 20 ? 6 : timeLimit <= 45 ? 8 : 12;
  const prompt =
    input.generationType === "idea"
      ? `${pick(subjects)} ${pick(actions, timeLimit)} at a ${pick(places, skillFocus.length)}. Mood: ${pick(moods, timeLimit * 2)}.`
      : `Draw ${count} ${skillFocus.toLowerCase()} studies inspired by ${theme}. ${lowEnergy ? "Keep linework rough and skip polish." : "Use construction first, then refine the clearest one."}`;

  return {
    title: `${timeLimit}-Minute ${skillFocus} Rep`,
    prompt,
    skillFocus,
    timeLimit,
    sessionType: input.sessionType,
    steps: stepsFor(skillFocus, timeLimit),
    doneCondition: `Done = ${timeLimit <= 20 ? "one page filled" : "a clear study set completed"}; no cleanup required.`,
    tags: [skillFocus.toLowerCase(), theme.toLowerCase(), input.energyLevel?.toLowerCase() ?? "steady"],
    referenceSuggestion: lowEnergy ? "Use one simple object or pose nearby." : "Use 2-3 references and simplify them into basic forms."
  };
}

export function planToIdea(plan: GeneratedPlan): Idea {
  return {
    id: crypto.randomUUID(),
    title: plan.title,
    description: plan.prompt,
    category: plan.tags[1] ?? "Drawing prompt",
    mood: plan.tags[2] ?? "Focused",
    skillFocus: plan.skillFocus,
    timeLimit: plan.timeLimit,
    doneCondition: plan.doneCondition,
    tags: plan.tags,
    favorite: false,
    createdAt: new Date().toISOString(),
    usedCount: 0
  };
}
