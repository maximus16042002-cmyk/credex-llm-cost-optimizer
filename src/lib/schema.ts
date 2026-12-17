import { z } from "zod";
import { MODELS } from "@/data/models";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/lib/types";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

// One workload line, checked at runtime. Used when loading saved form state now,
// and later for checking what the LLM intake returns.
export const workloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80),
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000),
  avgInputTokens: z.number().int().min(0).max(2_000_000),
  avgOutputTokens: z.number().int().min(0).max(500_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(20);
