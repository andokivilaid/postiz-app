// PATCH:gemini — CopilotKit via Gemini OpenAI-compatible endpoint
import OpenAI from 'openai';
import { OpenAIAdapter } from '@copilotkit/runtime';
import {
  getGeminiApiKey,
  geminiTextModel,
  geminiOpenAiCompatibleBaseUrl,
  isGeminiConfigured,
} from '@gitroom/nestjs-libraries/patches/gemini/gemini.config';

export function createCopilotServiceAdapter() {
  if (isGeminiConfigured()) {
    const openai = new OpenAI({
      apiKey: getGeminiApiKey()!,
      baseURL: geminiOpenAiCompatibleBaseUrl(),
    });
    return new OpenAIAdapter({
      model: geminiTextModel(),
      // @ts-expect-error CopilotKit accepts a custom OpenAI client
      openai,
    });
  }

  return new OpenAIAdapter({
    model: 'gpt-6.2-sol',
  });
}

export function isCopilotLlmReady(): boolean {
  if (isGeminiConfigured()) {
    return true;
  }
  return !!process.env.OPENAI_API_KEY;
}
