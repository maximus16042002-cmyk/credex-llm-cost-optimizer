import type { QualityRequirement, TaskType } from "@/lib/types";

// 1 = frontier, 2 = good enough, 3 = works for the cheapest option.
export type QualityTier = 1 | 2 | 3;

// Artificial Analysis Intelligence Index (v5.0.2), best listed variant of each model.
// Source and date are in MODEL_TIERS.md. Top score on the leaderboard was 65.
// Models missing from this map had no score, so the tool never recommends them
// (you can still pick them as your current model).
export const INTELLIGENCE_SCORES: Record<string, { score: number; estimated?: true }> = {
  "anthropic:claude-fable-5.2": { score: 65 },
  "openai:gpt-6.3-astra": { score: 64 },
  "google:gemini-4-carbon": { score: 60 },
  "anthropic:claude-opus-5.5": { score: 59 },
  "openai:gpt-6.2-sol": { score: 57 },
  "anthropic:claude-sonnet-5.5": { score: 55 },
  "openai:gpt-6.1-terra": { score: 51 },
  // Not on Artificial Analysis. LMArena text rank 14 (1496), close to Opus 5.5 (1504)
  // and above DeepSeek V4 Pro (1458). I placed it at 45 by judgment.
  "google:gemini-3.8-flash": { score: 45, estimated: true },
  "deepseek:deepseek-flash": { score: 41 },
  "anthropic:claude-haiku-5.5": { score: 37 },
  "openai:gpt-6-luna": { score: 28 },
  "mistral:mistral-large-4": { score: 26 },
  "deepseek:deepseek-v4-pro": { score: 23 },
  "google:gemini-3.5-flash-lite": { score: 12 },
  "mistral:mistral-small-4": { score: 4 },
  "groq:gpt-oss-120b": { score: 4 },
};

// How hard each task type is. Easy tasks (tagging, extracting, summarising) are
// fine on weaker models; coding and multi-step agents need stronger ones.
const TASK_DIFFICULTY: Record<TaskType, "easy" | "standard" | "hard"> = {
  classification: "easy",
  summarisation: "easy",
  chat: "standard",
  rag: "standard",
  codegen: "hard",
  agentic: "hard",
};

// Minimum score for tier 1, tier 2 and tier 3, per difficulty.
const MIN_SCORE: Record<"easy" | "standard" | "hard", [number, number, number]> = {
  easy: [45, 25, 1],
  standard: [55, 35, 10],
  hard: [60, 50, 30],
};

export function qualityTier(modelId: string, task: TaskType): QualityTier | null {
  const entry = INTELLIGENCE_SCORES[modelId];
  if (!entry) return null;
  const [t1, t2, t3] = MIN_SCORE[TASK_DIFFICULTY[task]];
  if (entry.score >= t1) return 1;
  if (entry.score >= t2) return 2;
  if (entry.score >= t3) return 3;
  return null;
}

export function meetsRequirement(tier: QualityTier | null, quality: QualityRequirement): boolean {
  if (tier === null) return false;
  if (quality === "frontier") return tier === 1;
  if (quality === "good_enough") return tier <= 2;
  return true; // "cheapest": any rated tier works
}
