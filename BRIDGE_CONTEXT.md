# Codex DeepSeek Bridge — Route Context

This bridge routes Codex model calls to the right upstream provider based on the selected model slug.

## Route mental model

- Direct DeepSeek:
  - `deepseek-pro`
  - `deepseek-flash`
- OpenRouter:
  - `openrouter-deepseek-pro`
  - `openrouter-deepseek-flash`
- GLM:
  - `glm-5.2`
  - `glm-5v-turbo`

OpenRouter is a provider gateway, not a model name. Operator-facing labels should say
“DeepSeek Pro via OpenRouter” or “DeepSeek Flash via OpenRouter” so the route stays obvious.

## API keys

- `DEEPSEEK_API_KEY` — direct DeepSeek route
- `OPENROUTER_KEY` — OpenRouter route
- `GLM_API_KEY` — GLM route

## Switching rule

The route is chosen by the active model slug. SwiftBar changes the model slug, and the bridge sends the
request to the matching upstream provider automatically.

