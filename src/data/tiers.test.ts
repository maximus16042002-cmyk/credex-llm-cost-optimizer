import { describe, expect, it } from "vitest";
import { meetsRequirement, qualityTier } from "./tiers";
import { MODELS } from "./models";
import { TASK_TYPES } from "@/lib/types";

describe("quality tiers", () => {
  it("never rates a model that has no benchmark score", () => {
    for (const task of TASK_TYPES) {
      expect(qualityTier("mistral:ministral-3-3b", task)).toBeNull();
      expect(qualityTier("groq:gpt-oss-20b", task)).toBeNull();
    }
  });

  it("rates every model the same or better on easy tasks than on hard ones", () => {
    for (const m of MODELS) {
      const easy = qualityTier(m.id, "classification") ?? 4;
      const hard = qualityTier(m.id, "agentic") ?? 4;
      expect(easy, m.id).toBeLessThanOrEqual(hard);
    }
  });

  it("maps quality requirements to tiers", () => {
    expect(meetsRequirement(1, "frontier")).toBe(true);
    expect(meetsRequirement(2, "frontier")).toBe(false);
    expect(meetsRequirement(2, "good_enough")).toBe(true);
    expect(meetsRequirement(3, "good_enough")).toBe(false);
    expect(meetsRequirement(3, "cheapest")).toBe(true);
    expect(meetsRequirement(null, "cheapest")).toBe(false);
  });
});
