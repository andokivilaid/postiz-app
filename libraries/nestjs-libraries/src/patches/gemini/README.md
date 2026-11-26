# PATCH: Gemini generative stack

Isolated Google Gemini support for Postiz (text/copilot, image, Omni video).

## Env

```env
LLM_PROVIDER=gemini
GOOGLE_GENERATIVE_AI_API_KEY=...   # or GEMINI_API_KEY
GEMINI_TEXT_MODEL=gemini-2.5-flash
GEMINI_IMAGE_MODEL=gemini-3.1-flash-image
GEMINI_VIDEO_MODEL=gemini-omni-1.2-flash
```

When `LLM_PROVIDER` is unset or `openai`, behaviour stays upstream-default.

## Core hooks (search `PATCH:gemini`)

- `libraries/nestjs-libraries/src/openai/openai.service.ts` — `generateImage` / `generatePromptForPicture`
- `apps/backend/src/api/routes/copilot.controller.ts` — CopilotKit adapter
- `libraries/nestjs-libraries/src/videos/video.module.ts` — registers `GeminiOmniVideo`
- `libraries/nestjs-libraries/src/agent/agent.graph.service.ts` — `getLlmClient()`
- `libraries/nestjs-libraries/src/agent/agent.graph.insert.service.ts` — `getLlmClient()`
- `libraries/nestjs-libraries/src/database/prisma/autopost/autopost.service.ts` — `getLlmClient()`
- `libraries/nestjs-libraries/src/videos/images-slides/images.slides.ts` — LLM availability

## Re-apply after upstream sync

1. Keep this `patches/gemini/` directory.
2. Re-apply the small `// PATCH:gemini` blocks in the files above.
3. Ensure `@google/genai` is in root `package.json` dependencies.

## Smoke

```bash
npx tsx --tsconfig tsconfig.base.json libraries/nestjs-libraries/src/patches/gemini/__smoke__/config.smoke.ts
```

Live image/video/copilot need a real `GOOGLE_GENERATIVE_AI_API_KEY` and are not run in CI here.

## Notes

- CopilotKit uses Gemini’s OpenAI-compatible base URL via `OpenAIAdapter`.
- Agent graphs / autopost use `getLlmClient()` (LangChain `ChatOpenAI` → Gemini OpenAI-compat when enabled).
- Image/video use current Gemini API models (Imagen/Veo in Gemini API are retired).

