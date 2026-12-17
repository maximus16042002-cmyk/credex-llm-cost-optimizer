"use client";

import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { MODELS } from "@/data/models";
import { workloadSchema } from "@/lib/schema";
import { optimiseWorkload } from "@/lib/engine/optimize";
import { PROVIDERS, type QualityRequirement, type TaskType, type WorkloadLine } from "@/lib/types";

const STORAGE_KEY = "workload-v1";

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  codegen: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const PROVIDER_LABELS: Record<(typeof PROVIDERS)[number], string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    label: "",
    modelId: "openai:gpt-6.3-astra",
    requestsPerMonth: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 300,
    taskType: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
  };
}

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Saved lines from a previous visit. Bad or old data is ignored and we start fresh.
function loadSaved(): WorkloadLine[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = workloadSchema.safeParse(JSON.parse(saved));
      if (parsed.success) return parsed.data;
    }
  } catch {
    // broken JSON in storage
  }
  return [newLine()];
}

export default function WorkloadForm() {
  // The form needs localStorage, so it only renders in the browser (Next 16 / React 19.3
  // pattern). The page shows a Suspense fallback on the server instead.
  use(browser("The saved workload is stored in localStorage."));

  const [lines, setLines] = useState<WorkloadLine[]>(loadSaved);

  // Save on every change so a reload keeps the form.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  function update(id: string, changes: Partial<WorkloadLine>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...changes } : l)));
  }

  const report = workloadSchema.safeParse(lines).success ? optimiseWorkload(lines) : null;

  return (
    <div className="space-y-6">
      {lines.map((line, i) => (
        <fieldset key={line.id} className="rounded-lg border border-slate-300 p-4">
          <legend className="px-1 font-semibold">Workload line {i + 1}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="What is it? (optional)" id={`label-${line.id}`}>
              <input
                id={`label-${line.id}`}
                className={inputClass}
                value={line.label}
                maxLength={80}
                placeholder="e.g. support chatbot"
                onChange={(e) => update(line.id, { label: e.target.value })}
              />
            </Field>
            <Field label="Current model" id={`model-${line.id}`}>
              <select
                id={`model-${line.id}`}
                className={inputClass}
                value={line.modelId}
                onChange={(e) => update(line.id, { modelId: e.target.value })}
              >
                {PROVIDERS.map((p) => (
                  <optgroup key={p} label={PROVIDER_LABELS[p]}>
                    {MODELS.filter((m) => m.provider === p).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <NumberField label="Requests per month" id={`req-${line.id}`} value={line.requestsPerMonth}
              onChange={(v) => update(line.id, { requestsPerMonth: v })} />
            <NumberField label="Avg input tokens per request" id={`in-${line.id}`} value={line.avgInputTokens}
              onChange={(v) => update(line.id, { avgInputTokens: v })} />
            <NumberField label="Avg output tokens per request" id={`out-${line.id}`} value={line.avgOutputTokens}
              onChange={(v) => update(line.id, { avgOutputTokens: v })} />
            <Field label="Task type" id={`task-${line.id}`}>
              <select
                id={`task-${line.id}`}
                className={inputClass}
                value={line.taskType}
                onChange={(e) => update(line.id, { taskType: e.target.value as TaskType })}
              >
                {Object.entries(TASK_LABELS).map(([value, text]) => (
                  <option key={value} value={value}>{text}</option>
                ))}
              </select>
            </Field>
            <Field label="Quality needed" id={`quality-${line.id}`}>
              <select
                id={`quality-${line.id}`}
                className={inputClass}
                value={line.quality}
                onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}
              >
                {Object.entries(QUALITY_LABELS).map(([value, text]) => (
                  <option key={value} value={value}>{text}</option>
                ))}
              </select>
            </Field>
            <PercentField label="Input that is a repeated prefix (system prompt, shared context)" id={`prefix-${line.id}`}
              value={line.cachedPrefixShare} onChange={(v) => update(line.id, { cachedPrefixShare: v })} />
            <PercentField label="Requests that can wait up to 24 hours" id={`batch-${line.id}`}
              value={line.batchableShare} onChange={(v) => update(line.id, { batchableShare: v })} />
          </div>
          {lines.length > 1 && (
            <button
              type="button"
              className="mt-4 text-sm text-red-700 underline"
              onClick={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
            >
              Remove line {i + 1}
            </button>
          )}
        </fieldset>
      ))}

      <button
        type="button"
        className="rounded-md border border-slate-400 px-4 py-2 font-medium hover:bg-slate-100"
        onClick={() => setLines((prev) => [...prev, newLine()])}
        disabled={lines.length >= 20}
      >
        + Add another workload line
      </button>

      {/* Temporary quick check of the engine. The real results page comes on Day 5. */}
      <p aria-live="polite" className="text-slate-700">
        {report
          ? `Today: ${money(report.currentMonthly)}/month. Optimised: ${money(report.optimisedMonthly)}/month.`
          : "Some fields are out of range. Check the numbers above."}
      </p>
    </div>
  );
}

const inputClass =
  "mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-slate-900 focus:outline-2 focus:outline-blue-600";

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
    </div>
  );
}

function NumberField({ label, id, value, onChange }: { label: string; id: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label} id={id}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        className={inputClass}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.round(Number(e.target.value) || 0)))}
      />
    </Field>
  );
}

// Shown as 0-100 %, stored as 0-1.
function PercentField({ label, id, value, onChange }: { label: string; id: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={`${label} (%)`} id={id}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={100}
        className={inputClass}
        value={Math.round(value * 100)}
        onChange={(e) => onChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)) / 100)}
      />
    </Field>
  );
}
