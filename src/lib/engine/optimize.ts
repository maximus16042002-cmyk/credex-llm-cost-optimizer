import { MODELS } from "@/data/models";
import { meetsRequirement, qualityTier, type QualityTier } from "@/data/tiers";
import type { Model, QualityRequirement, TaskType, WorkloadLine } from "@/lib/types";
import { lineMonthlyCost } from "./lineCost";

// Meterline's committed-capacity discount. The brief says to assume a flat 20% off.
export const COMMITTED_DISCOUNT = 0.2;

// Share of requests that are "easy" and could go to a small model, by task type.
// My own assumption (see ARCHITECTURE.md): in chat and RAG a good chunk of traffic is
// greetings, FAQ-style and short lookups; coding and agents have fewer easy requests.
// Classification is 0 because all of it is the same simple job, so the downgrade
// lever already covers it.
export const ROUTING_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  rag: 0.3,
  summarisation: 0.2,
  codegen: 0.2,
  agentic: 0.1,
  classification: 0,
};

// Levers are applied in this order, each one on what is left after the one before.
// Downgrade goes first because every later lever depends on which model you are on:
// caching savings on a model you are about to replace are not real savings.
export const LEVER_ORDER = ["downgrade", "caching", "batch", "routing", "commitment"] as const;
export type Lever = (typeof LEVER_ORDER)[number];

export interface ModelOption {
  model: Model;
  tier: QualityTier;
  monthlyCost: number; // with caching and batch applied
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: Model;
  recommendedModel: Model;
  routedTo: Model | null; // small model that takes the easy share, if routing helps
  routingShare: number;
  currentCost: number; // today: list price, no levers
  optimisedCost: number;
  savings: Record<Lever, number>;
  options: ModelOption[]; // top 3 models that meet the quality requirement
}

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsByLever: Record<Lever, number>;
}

const NO_LEVERS = { useCache: false, useBatch: false };
const CACHE_ONLY = { useCache: true, useBatch: false };
const ALL_LEVERS = { useCache: true, useBatch: true };

// Models that meet the quality requirement for this task, cheapest first.
function rankedOptions(line: WorkloadLine, quality: QualityRequirement, catalog: Model[]): ModelOption[] {
  const options: ModelOption[] = [];
  for (const model of catalog) {
    const tier = qualityTier(model.id, line.taskType);
    if (tier === null || !meetsRequirement(tier, quality)) continue;
    options.push({ model, tier, monthlyCost: lineMonthlyCost(line, model, ALL_LEVERS) });
  }
  return options.sort((a, b) => a.monthlyCost - b.monthlyCost);
}

function withRequests(line: WorkloadLine, share: number): WorkloadLine {
  return { ...line, requestsPerMonth: line.requestsPerMonth * share };
}

export function optimiseLine(line: WorkloadLine, catalog: Model[] = MODELS): LineResult {
  const current = catalog.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const currentCost = lineMonthlyCost(line, current, NO_LEVERS);
  const options = rankedOptions(line, line.quality, catalog);

  // 1. Downgrade: cheapest model that meets the requirement. It also has to be no more
  // expensive than the current model at list price, so this step never adds cost.
  const currentWithLevers = lineMonthlyCost(line, current, ALL_LEVERS);
  const better = options.find(
    (o) =>
      o.monthlyCost < currentWithLevers && lineMonthlyCost(line, o.model, NO_LEVERS) <= currentCost,
  );
  const recommended = better ? better.model : current;

  const afterDowngrade = lineMonthlyCost(line, recommended, NO_LEVERS);
  // 2. Caching, 3. batch: on the recommended model, never letting a step add cost.
  const afterCaching = Math.min(afterDowngrade, lineMonthlyCost(line, recommended, CACHE_ONLY));
  const afterBatch = Math.min(afterCaching, lineMonthlyCost(line, recommended, ALL_LEVERS));

  // 4. Routing: only when the user said "good enough". "Must stay frontier" means no
  // request should go to a weaker model, and "cheapest" is already on the cheapest one.
  let afterRouting = afterBatch;
  let routedTo: Model | null = null;
  const share = line.quality === "good_enough" ? ROUTING_SHARE[line.taskType] : 0;
  const smallest = rankedOptions(line, "cheapest", catalog)[0]?.model;
  if (share > 0 && smallest && smallest.id !== recommended.id) {
    const mixed =
      lineMonthlyCost(withRequests(line, 1 - share), recommended, ALL_LEVERS) +
      lineMonthlyCost(withRequests(line, share), smallest, ALL_LEVERS);
    if (mixed < afterBatch) {
      afterRouting = mixed;
      routedTo = smallest;
    }
  }

  // 5. Committed capacity: flat discount on whatever is left.
  const optimisedCost = afterRouting * (1 - COMMITTED_DISCOUNT);

  return {
    line,
    currentModel: current,
    recommendedModel: recommended,
    routedTo,
    routingShare: routedTo ? share : 0,
    currentCost,
    optimisedCost,
    savings: {
      downgrade: currentCost - afterDowngrade,
      caching: afterDowngrade - afterCaching,
      batch: afterCaching - afterBatch,
      routing: afterBatch - afterRouting,
      commitment: afterRouting - optimisedCost,
    },
    options: options.slice(0, 3),
  };
}

export function optimiseWorkload(lines: WorkloadLine[], catalog: Model[] = MODELS): Report {
  const results = lines.map((line) => optimiseLine(line, catalog));
  const savingsByLever = Object.fromEntries(
    LEVER_ORDER.map((lever) => [lever, results.reduce((sum, r) => sum + r.savings[lever], 0)]),
  ) as Record<Lever, number>;

  const currentMonthly = results.reduce((sum, r) => sum + r.currentCost, 0);
  const optimisedMonthly = results.reduce((sum, r) => sum + r.optimisedCost, 0);
  const monthlySavings = currentMonthly - optimisedMonthly;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsByLever,
  };
}
