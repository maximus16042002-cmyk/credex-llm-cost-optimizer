import { describe, expect, it } from "vitest";
import { baseMonthlyCost } from "./baseCost";
import type { Model, WorkloadLine } from "@/lib/types";

// Made-up model with round prices so the math is easy to check by hand.
// Real prices come later from PRICING_SOURCES.md.
const testModel: Model = {
  id: "test:model",
  provider: "openai",
  name: "Test Model",
  size: "mid",
  pricing: {
    inputPerM: 2,
    outputPerM: 8,
    cachedInputPerM: 0.5,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
};

const line: WorkloadLine = {
  id: "l1",
  label: "support chat",
  modelId: "test:model",
  requestsPerMonth: 10_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};

describe("baseMonthlyCost", () => {
  it("adds input and output cost at list price", () => {
    // 10M input tokens * $2 = $20, 5M output tokens * $8 = $40
    expect(baseMonthlyCost(line, testModel)).toBeCloseTo(60);
  });

  it("is zero when there are no requests", () => {
    expect(baseMonthlyCost({ ...line, requestsPerMonth: 0 }, testModel)).toBe(0);
  });
});
