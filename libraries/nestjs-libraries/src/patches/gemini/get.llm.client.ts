// PATCH:gemini — shared ChatOpenAI factory (OpenAI or Gemini OpenAI-compatible)
import { ChatOpenAI } from '@langchain/openai';
import {
  getGeminiApiKey,
  geminiTextModel,
  geminiOpenAiCompatibleBaseUrl,
  isGeminiConfigured,
} from '@gitroom/nestjs-libraries/patches/gemini/gemini.config';

export type GetLlmClientOptions = {
  /** Prefer Responses API (gpt-6 style). Disabled automatically for Gemini. */
  useResponsesApi?: boolean;
  temperature?: number;
  model?: string;
};

/**
 * Returns a ChatOpenAI client pointed at OpenAI or Gemini's OpenAI-compatible API
 * depending on LLM_PROVIDER / Gemini key configuration.
 */
export function getLlmClient(options: GetLlmClientOptions = {}): ChatOpenAI {
  if (isGeminiConfigured()) {
    return new ChatOpenAI({
      apiKey: getGeminiApiKey()!,
      model: options.model || geminiTextModel(),
      temperature: options.temperature,
      configuration: {
        baseURL: geminiOpenAiCompatibleBaseUrl(),
      },
      // Gemini OpenAI-compat does not implement the Responses API
      useResponsesApi: false,
    });
  }

  return new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'sk-proj-',
    model: options.model || 'gpt-6.2-sol',
    temperature: options.temperature,
    ...(options.useResponsesApi ? { useResponsesApi: true } : {}),
  });
}
