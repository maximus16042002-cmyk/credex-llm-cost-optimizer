# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 1
**Shipped today:** Got the brief at night, read it fully and picked the stack: Next.js (App Router) + TypeScript + Tailwind, Supabase for leads and reports, Resend for email, Gemini (free tier) for the plain-English intake, Vercel for hosting. Scaffolded the app, wrote the core types (providers, models, pricing, workload line, task type, quality level), added the first piece of the cost engine (base monthly cost at list price) with 2 Vitest tests, and set up GitHub Actions CI for lint, typecheck and tests. Used Claude Code to help with the scaffold and CI setup.
**Learned:** create-next-app now ships Next 16 with ESLint 10. Vitest 5 would not install next to `@types/node@20`, so I moved the types to v24. `next-env.d.ts` is gitignored, so CI has to run `next typegen` before `tsc --noEmit`, otherwise the types are missing on a clean checkout.
**Stuck on:** Nothing blocking yet. Assumptions I made so I can move on: prices are stored as USD per 1M tokens; batch pricing is stored as a ratio of list price; Groq is my host for the open-weight models (Llama); the Meterline 20% discount is applied last, on whatever cost is left after the other levers.
**Tomorrow:** Check every model price on the official pricing pages and write PRICING_SOURCES.md, build the model catalog, add caching/batch/downgrade levers to the engine with tests. Start messaging people who pay for LLM APIs for the customer conversations.
