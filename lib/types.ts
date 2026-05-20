export type EnergyLevel = "Low" | "Medium" | "High";

export type SessionType =
  | "Quick Rep"
  | "Serious Training"
  | "Project Session"
  | "Recovery Sketch";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type GenerationType = "next-rep" | "idea" | "session-plan";

export type SkillFocus =
  | "Gesture"
  | "Heads"
  | "Hands"
  | "Perspective"
  | "Value"
  | "Anatomy"
  | "Clothing/Folds"
  | "Animals"
  | "Environments"
  | "Props"
  | "Color";

export type GeneratedPlan = {
  title: string;
  prompt: string;
  skillFocus: string;
  timeLimit: number;
  sessionType?: SessionType;
  steps: string[];
  doneCondition: string;
  tags: string[];
  referenceSuggestion?: string;
};

export type Session = {
  id: string;
  date: string;
  sessionType: SessionType;
  plannedMinutes: number;
  actualMinutes: number;
  energyLevel: EnergyLevel;
  skillFocus: string;
  prompt: string;
  difficulty: Difficulty;
  notes: string;
  wentWell: string;
  wasHard: string;
  repeatNext: string;
};

export type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  mood: string;
  skillFocus: string;
  timeLimit: number;
  doneCondition: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  usedCount: number;
};

export type Settings = {
  aiProvider: "auto" | "openai" | "anthropic" | "gemini" | "local";
  preferredThemes: string[];
  dailyMinuteGoal: number;
  weeklyMinuteGoal: number;
  currentGoal: string;
};

export type GenerateRequest = {
  generationType: GenerationType;
  timeAvailable?: number;
  energyLevel?: EnergyLevel;
  sessionType?: SessionType;
  skillFocus?: string;
  preferredThemes?: string[];
  previousSessions?: Session[];
  currentGoal?: string;
};
