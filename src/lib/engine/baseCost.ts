import type { Model, WorkloadLine } from "@/lib/types";

const PER_MILLION = 1_000_000;

// Monthly list-price cost of a workload line on a given model,
// with no levers (no caching, no batch, no discounts) applied.
export function baseMonthlyCost(line: WorkloadLine, model: Model): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;

  const inputCost = (inputTokens / PER_MILLION) * model.pricing.inputPerM;
  const outputCost = (outputTokens / PER_MILLION) * model.pricing.outputPerM;

  return inputCost + outputCost;
}
