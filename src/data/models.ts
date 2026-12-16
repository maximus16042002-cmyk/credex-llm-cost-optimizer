import type { Model, ModelPricing } from "@/lib/types";

// Every number here is copied from an official pricing page.
// The URL and the date I checked it are in PRICING_SOURCES.md. If you change a
// price here, change it there too.
// All prices: USD per 1M tokens, standard tier, shortest context tier.

// Helper so each row stays short. Most providers give 50% off for batch and let
// batch requests also use cached prices.
function price(
  inputPerM: number,
  outputPerM: number,
  cachedInputPerM: number | null,
  extra: Partial<ModelPricing> = {},
): ModelPricing {
  return {
    inputPerM,
    outputPerM,
    cachedInputPerM,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    ...extra,
  };
}

export const MODELS: Model[] = [
  // OpenAI: no extra charge for cache writes
  { id: "openai:gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", size: "flagship", pricing: price(8, 40, 0.4) },
  { id: "openai:gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", size: "mid", pricing: price(2, 10, 0.1) },
  { id: "openai:gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", size: "mid", pricing: price(1, 5, 0.05) },
  { id: "openai:gpt-6-luna", provider: "openai", name: "GPT-6 Luna", size: "small", pricing: price(0.1, 0.5, 0.01) },

  // Anthropic: cache writes (5 minute) cost 1.25x input
  { id: "anthropic:claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", size: "flagship", pricing: price(8, 40, 0.2, { cacheWritePerM: 10 }) },
  { id: "anthropic:claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", size: "flagship", pricing: price(4, 20, 0.2, { cacheWritePerM: 5 }) },
  { id: "anthropic:claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", size: "mid", pricing: price(2, 10, 0.1, { cacheWritePerM: 2.5 }) },
  { id: "anthropic:claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", size: "small", pricing: price(0.1, 0.5, 0.01, { cacheWritePerM: 0.125 }) },

  // Google Gemini (paid tier). Gemini 3.8 Flash price doubles on 1 Jan 2027.
  { id: "google:gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", size: "flagship", pricing: price(4, 20, 0.2) },
  { id: "google:gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", size: "mid", pricing: price(0.75, 3.75, 0.075) },
  { id: "google:gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", size: "small", pricing: price(0.3, 2.5, 0.03) },

  // Mistral: only Large 4 lists a cached price
  { id: "mistral:mistral-large-4", provider: "mistral", name: "Mistral Large 4", size: "flagship", pricing: price(0.7, 2.1, 0.07) },
  { id: "mistral:mistral-small-4", provider: "mistral", name: "Mistral Small 4", size: "mid", pricing: price(0.15, 0.6, null) },
  { id: "mistral:ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", size: "small", pricing: price(0.1, 0.1, null) },

  // DeepSeek: peak-hour prices (off-peak is half). No batch API. Only two models listed.
  { id: "deepseek:deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", size: "flagship", pricing: price(1.32, 3.96, 0.044, { batchDiscount: null }) },
  { id: "deepseek:deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", size: "small", pricing: price(0.3, 1.2, 0.006, { batchDiscount: null }) },

  // Groq (open-weight models). Cached input is 50% off, and batch does not stack with it.
  { id: "groq:gpt-oss-120b", provider: "groq", name: "gpt-oss-120b (Groq)", size: "flagship", pricing: price(0.33, 0.71, 0.165, { batchStacksWithCache: false }) },
  { id: "groq:qwen3.8-27b", provider: "groq", name: "Qwen 3.8 27B (Groq, preview)", size: "mid", pricing: price(0.8, 4, null, { batchDiscount: null }) },
  { id: "groq:gpt-oss-20b", provider: "groq", name: "gpt-oss-20b (Groq)", size: "small", pricing: price(0.17, 0.36, 0.085, { batchStacksWithCache: false }) },
];

export function getModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}
