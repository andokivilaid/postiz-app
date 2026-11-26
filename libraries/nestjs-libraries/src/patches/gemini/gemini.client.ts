// PATCH:gemini
import { GoogleGenAI } from '@google/genai';
import {
  getGeminiApiKey,
  geminiTextModel,
  geminiImageModel,
  geminiVideoModel,
} from '@gitroom/nestjs-libraries/patches/gemini/gemini.config';

let client: GoogleGenAI | undefined;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Gemini is not configured: set GOOGLE_GENERATIVE_AI_API_KEY or GEMINI_API_KEY'
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

export {
  geminiTextModel,
  geminiImageModel,
  geminiVideoModel,
  getGeminiApiKey,
};
