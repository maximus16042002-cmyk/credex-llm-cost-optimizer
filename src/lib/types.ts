// Core domain types for the cost optimizer.
// Everything else (form, intake, engine, results page) works with these shapes,
// so they live in one place.

export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq", // hosts open-weight models (gpt-oss, Qwen). Its Llama models have no public price.
] as const;
export type ProviderId = (typeof PROVIDERS)[number];

// Size class inside a provider's lineup (brief asks for flagship, mid and smallest).
export type ModelSize = "flagship" | "mid" | "small";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "codegen",
  "rag",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = ["frontier", "good_enough", "cheapest"] as const;
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

// Prices are always USD per 1 million tokens, copied from the official pricing pages
// listed in PRICING_SOURCES.md. Optional fields are null when the provider does not
// offer that discount.
export interface ModelPricing {
  inputPerM: number;
  outputPerM: number;
  cachedInputPerM: number | null; // price of a cache hit (read). null = no caching offered
  cacheWritePerM: number | null; // price to write the cache. null = writes cost the normal input price
  batchDiscount: number | null; // share taken off list price, e.g. 0.5 = half price. null = no batch API
  batchStacksWithCache: boolean; // can a batch request also get the cached price? (Groq says no)
}

export interface Model {
  id: string; // our own stable id, e.g. "openai:gpt-x"
  provider: ProviderId;
  name: string; // display name
  size: ModelSize;
  pricing: ModelPricing;
}

// One line of a workload, e.g. "support chat on model X, 40k requests a month".
export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  cachedPrefixShare: number; // 0..1, share of input that is a repeated prefix
  batchableShare: number; // 0..1, share of requests that can wait 24h
}
