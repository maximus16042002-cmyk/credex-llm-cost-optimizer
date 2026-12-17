# Model Tiers

The cost engine only recommends a cheaper model if it is in a quality tier that meets what the user asked for. This file explains how each model got its tier. The code is in `src/data/tiers.ts`.

## How the tiers work

There are three tiers:

- **Tier 1 (frontier):** needed for "must stay frontier"
- **Tier 2 (good):** OK for "good enough is fine"
- **Tier 3 (works):** OK for "cheapest that works"

Each model gets one score from a public benchmark. Then the score needed for each tier depends on how hard the task is:

| Task difficulty | Task types | Tier 1 needs | Tier 2 needs | Tier 3 needs |
|---|---|---|---|---|
| Easy | classification / extraction, summarisation | 45+ | 25+ | 1+ |
| Standard | chat, RAG / Q&A | 55+ | 35+ | 10+ |
| Hard | code generation, agentic / multi-step | 60+ | 50+ | 30+ |

A model with no benchmark score gets no tier and is never recommended. You can still pick it as your current model.

## Source

**Artificial Analysis Intelligence Index v5.0.2**, best listed variant of each model: https://artificialanalysis.ai/leaderboards/models — checked 2026-12-17. The top score on the leaderboard was 65 (Claude Fable 5.2).

I used this as the main source because it covers 15 of my 19 models on one scale, and the index already includes agentic and coding evaluations (Terminal-Bench 4.1, FrontierCode-AA 2.0 and others, per the page).

Second source, used for one model and as a sanity check: **LMArena text and WebDev leaderboards**, https://arena.ai/leaderboard/text and https://arena.ai/leaderboard/webdev (lmarena.ai redirects there), dated 15 Dec 2026, checked 2026-12-17. Only the top 15 is visible without expanding, so it could not cover the smaller models.

## Placements

| Model | Score | Easy tasks | Standard tasks | Hard tasks |
|---|---|---|---|---|
| Claude Fable 5.2 | 65 | 1 | 1 | 1 |
| GPT-6.3 Astra | 64 | 1 | 1 | 1 |
| Gemini 4 Carbon | 60 | 1 | 1 | 1 |
| Claude Opus 5.5 | 59 | 1 | 1 | 2 |
| GPT-6.2 Sol | 57 | 1 | 1 | 2 |
| Claude Sonnet 5.5 | 55 | 1 | 1 | 2 |
| GPT-6.1 Terra | 51 | 1 | 2 | 2 |
| Gemini 3.8 Flash | 45 (estimated) | 1 | 2 | 3 |
| DeepSeek V4.1 Flash | 41 | 2 | 2 | 3 |
| Claude Haiku 5.5 | 37 | 2 | 2 | 3 |
| GPT-6 Luna | 28 | 2 | 3 | none |
| Mistral Large 4 | 26 | 2 | 3 | none |
| DeepSeek V4 Pro | 23 | 3 | 3 | none |
| Gemini 3.5 Flash-Lite | 12 | 3 | 3 | none |
| Mistral Small 4 | 4 | 3 | none | none |
| gpt-oss-120b (Groq) | 4 | 3 | none | none |
| Ministral 3 (3B) | no score | none | none | none |
| gpt-oss-20b (Groq) | no score | none | none | none |
| Qwen 3.8 27B (Groq) | not listed | none | none | none |

## Where I used judgment

- **The thresholds are mine.** No benchmark says "45 is good enough for classification". I picked the cut-offs so that frontier means roughly the top group on the leaderboard (55+ for chat), and so that easy jobs like tagging tickets can use much smaller models. I made hard tasks (coding, agents) stricter because errors there cost more (a broken tool call or wrong code) than a slightly worse summary.
- **Gemini 3.8 Flash** is not on Artificial Analysis. On LMArena text it is rank 14 with 1496, just below Claude Opus 5.5 (1504) and above DeepSeek V4 Pro (1458). LMArena also tags it as a "Daily Driver" model. I placed it at 45, which is on the careful side given how close it is to Opus 5.5 on LMArena.
- **DeepSeek V4 Pro (23) scores below DeepSeek V4.1 Flash (41).** That looks backwards, but V4.1 Flash is the newer model (1214 vs 0813 version). I kept the benchmark numbers as they are instead of guessing.
- **gpt-oss-120b and Mistral Small 4 score 4.** The listed variants may be low-effort settings. I still only allow them for easy tasks, which is where people actually use them.
- **Models without a score** (Ministral 3B, gpt-oss-20b, Qwen 3.8 27B) are never recommended. I'd rather leave out a cheap option than recommend one I can't back with a source.
- **One score per model, not one per task.** Artificial Analysis did not show separate coding or agentic indexes on the pages I could read. Using a single index and different thresholds per task is simpler and easier to check, but it can't capture a model that is great at code and weak at chat.
