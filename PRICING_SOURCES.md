# Pricing Sources

Every price used by the cost engine (`src/data/models.ts`). All prices are USD per 1M tokens, standard (pay as you go) tier, shortest context tier. I checked every page on 2026-12-16.

Batch prices are not listed line by line where the provider just gives a flat discount; the discount and its source are listed under each provider instead.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $0 extra (normal input price) / read $0.40 (Astra), $0.10 (Sol), $0.05 (Terra), $0.01 (Luna) per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch API: half of the standard price for input, cached input and output (the page lists batch prices that are exactly 50% of standard) — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

Notes: the old URL platform.openai.com/docs/pricing now redirects to the page above. Prices above 272K input tokens are higher; I use the short-context prices.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100,000 tokens) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $10 / read $0.20 per 1M tokens (Fable 5.2) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $5 / read $0.20 per 1M tokens (Opus 5.5) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $2.50 / read $0.10 per 1M tokens (Sonnet 5.5) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $0.125 / read $0.01 per 1M tokens (Haiku 5.5) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Batch API: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

Notes: write prices are the 5-minute cache. Haiku 5.5 costs 5x more for prompts over 100,000 tokens; I use the lower price. The page does not say outright whether the batch discount also applies to cache prices; I assumed it does.

## Google (Gemini)
- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching: write $0 extra / read $0.20 (4 Carbon), $0.075 (3.8 Flash), $0.03 (3.5 Flash-Lite) per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Batch API: 50% cost reduction, also on cached tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16

Notes: ai.google.dev/gemini-api/docs/pricing now redirects to the page above. Gemini 3.8 Flash goes up to $1.50 / $7.50 on 1 January 2027. From 12 January 2027, Gemini 4 cache writes will cost 1.25x input. Explicit caching also has an hourly storage fee for the Flash models; I left storage out and treat caching as implicit (no write or storage fee).

## Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching: write $0 extra / read $0.07 per 1M tokens (Mistral Large 4 only, the other two have no cached price listed) — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch API: "reduces the price by 50%" — https://mistral.ai/pricing — checked 2026-12-16

Notes: the FAQ on mistral.ai/pricing says "Mistral Large costs $0.5 /M tokens in and $1.5 /M tokens out", which does not match the docs table ($0.7 / $2.1 for Large 4). I use the docs table because it names the exact model.

## DeepSeek
- DeepSeek V4 Pro (deepseek-v4-pro): input $1.32 / output $3.96 per 1M tokens (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V4.1 Flash (deepseek-flash): input $0.3 / output $1.2 per 1M tokens (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Prompt caching: write $0 extra / read $0.044 (V4 Pro), $0.006 (Flash) per 1M tokens (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Batch API: none listed — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16

Notes: off-peak prices are half. Peak is 01:00–04:00 and 06:00–10:00 UTC on weekdays. I use peak prices so I don't overstate savings. DeepSeek only lists two models right now, so there is no mid-tier model for this provider.

## Groq (open-weight models)
- gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Qwen 3.8 27B (preview): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: write $0 extra / read 50% of input ($0.165 for gpt-oss-120b, $0.085 for gpt-oss-20b) per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch API: 50% off, gpt-oss models only, and it "does not stack with prompt caching discounts" — https://console.groq.com/docs/batch — checked 2026-12-16

Notes: groq.com/pricing did not show any prices, so I used the models page. Groq's Llama models (llama-3.3-70b, llama-3.1-8b) say "Contact Sales" instead of a price, so I could not include them. Qwen 3.8 27B is marked as a preview model.
