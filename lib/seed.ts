import type { Idea, Session, Settings } from "@/lib/types";

const today = new Date();
const isoDaysAgo = (days: number) => {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

export const seedSessions: Session[] = [
  {
    id: "seed-session-1",
    date: isoDaysAgo(0),
    sessionType: "Quick Rep",
    plannedMinutes: 20,
    actualMinutes: 18,
    energyLevel: "Low",
    skillFocus: "Hands",
    prompt: "Draw 6 hands holding mugs, keys, or small tools. Build each with boxes and wedges first.",
    difficulty: "Medium",
    notes: "Kept it simple and finished the page.",
    wentWell: "The thumb placement improved after the third hand.",
    wasHard: "Finger lengths got stiff.",
    repeatNext: "More hands around simple objects."
  },
  {
    id: "seed-session-2",
    date: isoDaysAgo(2),
    sessionType: "Serious Training",
    plannedMinutes: 45,
    actualMinutes: 42,
    energyLevel: "High",
    skillFocus: "Perspective",
    prompt: "Sketch 4 tiny market stalls in one-point perspective. Keep each to 10 minutes.",
    difficulty: "Hard",
    notes: "Perspective lines helped me stay grounded.",
    wentWell: "Boxes felt more convincing.",
    wasHard: "Details pulled me off track.",
    repeatNext: "Props in perspective with a timer."
  },
  {
    id: "seed-session-3",
    date: isoDaysAgo(5),
    sessionType: "Recovery Sketch",
    plannedMinutes: 10,
    actualMinutes: 12,
    energyLevel: "Low",
    skillFocus: "Gesture",
    prompt: "Draw 12 loose gesture poses from imagination. No cleanup, no shading.",
    difficulty: "Easy",
    notes: "Good reset after a long day.",
    wentWell: "Started without overthinking.",
    wasHard: "Some poses repeated.",
    repeatNext: "Use animal poses as a warmup."
  }
];

export const seedIdeas: Idea[] = [
  {
    id: "seed-idea-1",
    title: "Weathered Ranger Kit",
    description: "Design a compact outdoor kit for a tired fantasy ranger: knife, pouch, water flask, and map tube.",
    category: "Prop/gear design",
    mood: "Practical",
    skillFocus: "Props",
    timeLimit: 20,
    doneCondition: "Done = 4 items drawn with simple labels.",
    tags: ["gear", "fantasy", "props"],
    favorite: true,
    createdAt: isoDaysAgo(1),
    usedCount: 0
  },
  {
    id: "seed-idea-2",
    title: "Space Mechanic Lunch Break",
    description: "A space explorer repairing a boot beside an industrial airlock while eating from a tin bowl.",
    category: "Sci-fi industrial",
    mood: "Quiet",
    skillFocus: "Gesture",
    timeLimit: 45,
    doneCondition: "Done = one clear character pose plus 3 background shapes.",
    tags: ["sci-fi", "character", "environment"],
    favorite: false,
    createdAt: isoDaysAgo(4),
    usedCount: 1
  }
];

export const defaultSettings: Settings = {
  aiProvider: "auto",
  preferredThemes: ["Fantasy adventurer", "Prop/gear design", "Cozy slice-of-life"],
  dailyMinuteGoal: 20,
  weeklyMinuteGoal: 120,
  currentGoal: "Build consistency with short deliberate reps."
};
