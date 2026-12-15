# LLM Cost Optimizer (working name)

A free web tool for engineers and founders who pay for LLM APIs. You describe your workload, and it shows what you spend today, which cheaper models would do the same job, which pricing levers (caching, batch, routing) you are missing, and how much you could save. Built as the Round 1 take-home for Meterline (a fictional company).

Work in progress. Full README (screenshots, demo video, decisions, deploy link) comes later in the week.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in your own keys
npm run dev
```

Checks (same as CI):

```bash
npm run lint
npm run typecheck
npm test
```
