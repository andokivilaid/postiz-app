// PATCH:gemini — isolated config; re-apply after upstream syncs

export type LlmProvider = 'openai' | 'gemini';

export function getLlmProvider(): LlmProvider {
  const raw = (process.env.LLM_PROVIDER || 'openai').toLowerCase().trim();
  return raw === 'gemini' ? 'gemini' : 'openai';
}

export function getGeminiApiKey(): string | undefined {
  return (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    undefined
  );
}

export function isGeminiConfigured(): boolean {
  return getLlmProvider() === 'gemini' && !!getGeminiApiKey();
}

export function isAnyLlmConfigured(): boolean {
  if (isGeminiConfigured()) {
    return true;
  }
  return !!process.env.OPENAI_API_KEY;
}

export function geminiTextModel(): string {
  return process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash';
}

export function geminiImageModel(): string {
  return process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
}

export function geminiVideoModel(): string {
  return process.env.GEMINI_VIDEO_MODEL || 'gemini-omni-1.2-flash';
}

/** OpenAI-compatible Gemini endpoint for CopilotKit OpenAIAdapter */
export function geminiOpenAiCompatibleBaseUrl(): string {
  return (
    process.env.GEMINI_OPENAI_BASE_URL ||
    'https://generativelanguage.googleapis.com/v1beta/openai/'
  );
}
