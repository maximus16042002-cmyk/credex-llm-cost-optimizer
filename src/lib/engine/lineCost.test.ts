import { describe, expect, it } from "vitest";
import { lineMonthlyCost } from "./lineCost";
import { baseMonthlyCost } from "./baseCost";
import type { Model, ModelPricing, WorkloadLine } from "@/lib/types";

// Made-up round prices so each expected number can be worked out by hand.
function makeModel(pricing: Partial<ModelPricing> = {}): Model {
  return {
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
      ...pricing,
    },
  };
}

const baseLine: WorkloadLine = {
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

const NONE = { useCache: false, useBatch: false };

describe("lineMonthlyCost", () => {
  it("matches the plain list-price cost when no levers are on", () => {
    const line = { ...baseLine, cachedPrefixShare: 0.8, batchableShare: 0.5 };
    expect(lineMonthlyCost(line, makeModel(), NONE)).toBeCloseTo(baseMonthlyCost(line, makeModel()));
  });

  it("charges the cached price on the prefix and the write price on cache writes", () => {
    // 100k requests, 1000 input tokens (800 of them a shared prefix), no output.
    const line = { ...baseLine, requestsPerMonth: 100_000, avgOutputTokens: 0, cachedPrefixShare: 0.8 };
    // non-prefix input: 100k * 200 tokens at $2   = $40
    // prefix reads:     100k * 800 tokens at $0.5 = $40
    // 8640 writes pay $2 instead of $0.5 on 800 tokens = 8640 * 800 * 1.5 / 1M = $10.368
    expect(lineMonthlyCost(line, makeModel(), { useCache: true, useBatch: false })).toBeCloseTo(90.368);
  });

  it("never makes the cost higher by turning caching on", () => {
    // Low traffic + expensive cache writes: every request is a write, so caching loses money.
    const model = makeModel({ cacheWritePerM: 2.5 });
    const line = { ...baseLine, requestsPerMonth: 1_000, cachedPrefixShare: 0.9 };
    expect(lineMonthlyCost(line, model, { useCache: true, useBatch: false })).toBeCloseTo(
      baseMonthlyCost(line, model),
    );
  });

  it("ignores caching for a model with no cached price", () => {
    const model = makeModel({ cachedInputPerM: null });
    const line = { ...baseLine, cachedPrefixShare: 0.8 };
    expect(lineMonthlyCost(line, model, { useCache: true, useBatch: false })).toBeCloseTo(
      baseMonthlyCost(line, model),
    );
  });

  it("gives the batch discount only to the share of requests that can wait", () => {
    // base cost is $60; half the requests at half price saves a quarter -> $45
    const line = { ...baseLine, batchableShare: 0.5 };
    expect(lineMonthlyCost(line, makeModel(), { useCache: false, useBatch: true })).toBeCloseTo(45);
  });

  it("does nothing for batch when the model has no batch API", () => {
    const model = makeModel({ batchDiscount: null });
    const line = { ...baseLine, batchableShare: 1 };
    expect(lineMonthlyCost(line, model, { useCache: false, useBatch: true })).toBeCloseTo(60);
  });

  it("does not stack cache and batch discounts when the provider says they don't stack", () => {
    // Groq-style: every request is batchable, so caching should add no extra saving.
    const model = makeModel({ batchStacksWithCache: false });
    const line = { ...baseLine, requestsPerMonth: 100_000, cachedPrefixShare: 0.8, batchableShare: 1 };
    const batchOnly = lineMonthlyCost(line, model, { useCache: false, useBatch: true });
    const both = lineMonthlyCost(line, model, { useCache: true, useBatch: true });
    expect(both).toBeCloseTo(batchOnly);
  });
});
