import { describe, expect, it } from "vitest";
import { COMMITTED_DISCOUNT, LEVER_ORDER, optimiseLine, optimiseWorkload } from "./optimize";
import { lineMonthlyCost } from "./lineCost";
import { getModel } from "@/data/models";
import { qualityTier } from "@/data/tiers";
import type { WorkloadLine } from "@/lib/types";

// A support bot on an expensive flagship model with a long system prompt.
const supportBot: WorkloadLine = {
  id: "a",
  label: "support bot",
  modelId: "anthropic:claude-fable-5.2",
  requestsPerMonth: 40_000,
  avgInputTokens: 3_000,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.8,
  batchableShare: 0,
};

// A nightly tagging job: simple, can all wait for batch.
const nightlyTagging: WorkloadLine = {
  id: "b",
  label: "ticket tagging",
  modelId: "openai:gpt-6.3-astra",
  requestsPerMonth: 200_000,
  avgInputTokens: 600,
  avgOutputTokens: 30,
  taskType: "classification",
  quality: "cheapest",
  cachedPrefixShare: 0.5,
  batchableShare: 1,
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe("optimiseLine / optimiseWorkload", () => {
  it("does not double count: lever savings add up exactly to current minus optimised", () => {
    const report = optimiseWorkload([supportBot, nightlyTagging]);
    for (const r of report.lines) {
      const leverTotal = sum(LEVER_ORDER.map((lever) => r.savings[lever]));
      expect(leverTotal).toBeCloseTo(r.currentCost - r.optimisedCost, 6);
      // every single lever saves something or nothing, never a negative amount
      for (const lever of LEVER_ORDER) expect(r.savings[lever]).toBeGreaterThanOrEqual(-1e-9);
    }
    expect(sum(Object.values(report.savingsByLever))).toBeCloseTo(report.monthlySavings, 6);
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12, 6);
  });

  it("works out caching savings on the recommended model, not the one being replaced", () => {
    const r = optimiseLine(supportBot);
    expect(r.recommendedModel.id).not.toBe(supportBot.modelId);
    const rec = r.recommendedModel;
    const expected =
      lineMonthlyCost(supportBot, rec, { useCache: false, useBatch: false }) -
      lineMonthlyCost(supportBot, rec, { useCache: true, useBatch: false });
    expect(r.savings.caching).toBeCloseTo(expected, 6);
    // caching on the old flagship would have looked much bigger, which is the trap
    const fable = getModel(supportBot.modelId)!;
    const onOldModel =
      lineMonthlyCost(supportBot, fable, { useCache: false, useBatch: false }) -
      lineMonthlyCost(supportBot, fable, { useCache: true, useBatch: false });
    expect(r.savings.caching).toBeLessThan(onOldModel);
  });

  it("keeps 'must stay frontier' lines on a tier 1 model and never routes them", () => {
    const r = optimiseLine({ ...supportBot, quality: "frontier" });
    expect(qualityTier(r.recommendedModel.id, "chat")).toBe(1);
    expect(r.routedTo).toBeNull();
    expect(r.savings.routing).toBe(0);
  });

  it("applies the 20% committed discount last, on what is left after the other levers", () => {
    const r = optimiseLine(supportBot);
    const beforeCommit = r.currentCost - r.savings.downgrade - r.savings.caching - r.savings.batch - r.savings.routing;
    expect(r.savings.commitment).toBeCloseTo(beforeCommit * COMMITTED_DISCOUNT, 6);
  });

  it("does not invent a downgrade when the line is already on the cheapest suitable model", () => {
    const cheapest = optimiseLine(nightlyTagging).recommendedModel;
    const r = optimiseLine({ ...nightlyTagging, modelId: cheapest.id });
    expect(r.recommendedModel.id).toBe(cheapest.id);
    expect(r.savings.downgrade).toBe(0);
  });

  it("only offers top-3 options that meet the quality requirement, cheapest first", () => {
    const r = optimiseLine({ ...supportBot, taskType: "codegen", quality: "frontier" });
    expect(r.options.length).toBeGreaterThan(0);
    expect(r.options.length).toBeLessThanOrEqual(3);
    for (const o of r.options) expect(o.tier).toBe(1);
    const costs = r.options.map((o) => o.monthlyCost);
    expect([...costs].sort((a, b) => a - b)).toEqual(costs);
  });
});
