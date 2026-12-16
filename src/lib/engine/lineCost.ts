import type { Model, WorkloadLine } from "@/lib/types";

const PER_MILLION = 1_000_000;

// A cache entry lives about 5 minutes on most providers (Anthropic's default,
// OpenAI's implicit cache). If traffic is spread over the month, the prefix has to
// be written again roughly once per 5-minute window. 30 days * 24 h * 12 = 8640.
// Groq and Gemini keep caches longer, so this is on the safe (pessimistic) side.
export const CACHE_WRITES_PER_MONTH = 30 * 24 * 12;

export interface CostOptions {
  useCache: boolean; // cache the repeated prefix (line.cachedPrefixShare)
  useBatch: boolean; // send the batchable share (line.batchableShare) through the batch API
}

// Cost of `requests` requests of this line, with or without the cache price on the
// prefix, times a price multiplier (1 for normal, 0.5 for half-price batch).
function groupCost(
  requests: number,
  line: WorkloadLine,
  model: Model,
  cached: boolean,
  multiplier: number,
): number {
  const p = model.pricing;
  const prefixTokens = line.avgInputTokens * line.cachedPrefixShare;
  const otherInputTokens = line.avgInputTokens - prefixTokens;
  const prefixPrice = cached && p.cachedInputPerM !== null ? p.cachedInputPerM : p.inputPerM;

  const perRequest =
    otherInputTokens * p.inputPerM + prefixTokens * prefixPrice + line.avgOutputTokens * p.outputPerM;

  return (requests * perRequest * multiplier) / PER_MILLION;
}

// Monthly cost of one workload line on one model, with the chosen levers on.
// All levers are worked out together here, on purpose: batch and caching touch the
// same tokens, so adding their savings up separately would count some savings twice.
export function lineMonthlyCost(line: WorkloadLine, model: Model, opts: CostOptions): number {
  const p = model.pricing;
  const canBatch = opts.useBatch && p.batchDiscount !== null;
  const canCache = opts.useCache && p.cachedInputPerM !== null && line.cachedPrefixShare > 0;

  const batchRequests = canBatch ? line.requestsPerMonth * line.batchableShare : 0;
  const realtimeRequests = line.requestsPerMonth - batchRequests;
  const batchMultiplier = canBatch ? 1 - (p.batchDiscount ?? 0) : 1;
  // Some providers (Groq) don't give the cache price on batch requests.
  const batchGetsCache = canCache && p.batchStacksWithCache;

  const withoutCacheWrites =
    groupCost(realtimeRequests, line, model, canCache, 1) +
    groupCost(batchRequests, line, model, batchGetsCache, batchMultiplier);

  if (!canCache) return withoutCacheWrites;

  // Some requests have to write the cache instead of reading it. Those pay the write
  // price (or normal input price) for the prefix instead of the cheap read price.
  // I charge these at full price even inside batch, to stay on the safe side.
  const cacheUsers = realtimeRequests + (batchGetsCache ? batchRequests : 0);
  const writes = Math.min(cacheUsers, CACHE_WRITES_PER_MONTH);
  const prefixTokens = line.avgInputTokens * line.cachedPrefixShare;
  const writePrice = p.cacheWritePerM ?? p.inputPerM;
  const extraForWrites = (writes * prefixTokens * (writePrice - (p.cachedInputPerM ?? 0))) / PER_MILLION;

  const withCache = withoutCacheWrites + extraForWrites;

  // With low traffic, paying for cache writes can cost more than it saves.
  // Nobody would turn caching on in that case, so fall back to no caching.
  const noCache = lineMonthlyCost(line, model, { ...opts, useCache: false });
  return Math.min(withCache, noCache);
}
