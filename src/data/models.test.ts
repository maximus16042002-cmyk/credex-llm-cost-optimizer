import { describe, expect, it } from "vitest";
import { MODELS, getModel } from "./models";
import { PROVIDERS } from "@/lib/types";

describe("model catalog", () => {
  it("has a flagship and a small model for every provider", () => {
    for (const provider of PROVIDERS) {
      const sizes = MODELS.filter((m) => m.provider === provider).map((m) => m.size);
      expect(sizes, provider).toContain("flagship");
      expect(sizes, provider).toContain("small");
    }
  });

  it("has sane prices (positive, cache read cheaper than normal input)", () => {
    for (const m of MODELS) {
      expect(m.pricing.inputPerM, m.id).toBeGreaterThan(0);
      expect(m.pricing.outputPerM, m.id).toBeGreaterThan(0);
      if (m.pricing.cachedInputPerM !== null) {
        expect(m.pricing.cachedInputPerM, m.id).toBeLessThan(m.pricing.inputPerM);
      }
    }
  });

  it("has unique ids and finds models by id", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getModel("anthropic:claude-haiku-5.5")?.name).toBe("Claude Haiku 5.5");
    expect(getModel("nope")).toBeUndefined();
  });
});
