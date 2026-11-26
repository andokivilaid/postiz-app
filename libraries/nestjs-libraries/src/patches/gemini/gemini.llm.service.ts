// PATCH:gemini — text / structured LLM helpers
import { Injectable } from '@nestjs/common';
import { TypeOf, ZodTypeAny } from 'zod';
import {
  getGeminiClient,
  geminiTextModel,
} from '@gitroom/nestjs-libraries/patches/gemini/gemini.client';

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

@Injectable()
export class GeminiLlmService {
  async chat(
    messages: ChatMessage[],
    options?: { model?: string; temperature?: number }
  ): Promise<string> {
    const ai = getGeminiClient();
    const system = messages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n\n');
    const contents = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    const response = await ai.models.generateContent({
      model: options?.model || geminiTextModel(),
      contents,
      config: {
        ...(system ? { systemInstruction: system } : {}),
        temperature: options?.temperature ?? 0.7,
      },
    });

    return response.text || '';
  }

  async parseStructured<T extends ZodTypeAny>(
    messages: ChatMessage[],
    schema: T,
    _schemaName: string,
    options?: { model?: string; temperature?: number }
  ): Promise<TypeOf<T>> {
    const withJsonHint: ChatMessage[] = [
      ...messages,
      {
        role: 'user',
        content:
          'Respond with valid JSON only that matches the requested schema. No markdown fences.',
      },
    ];

    const text = await this.chat(withJsonHint, {
      ...options,
      temperature: options?.temperature ?? 0.2,
    });

    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    const arrayStart = text.indexOf('[');
    const arrayEnd = text.lastIndexOf(']');
    let raw = text;
    if (start >= 0 && end > start && (arrayStart < 0 || start < arrayStart)) {
      raw = text.slice(start, end + 1);
    } else if (arrayStart >= 0 && arrayEnd > arrayStart) {
      raw = text.slice(arrayStart, arrayEnd + 1);
    }

    return schema.parse(JSON.parse(raw));
  }

  async generatePromptForPicture(prompt: string): Promise<string> {
    const text = await this.chat([
      {
        role: 'system',
        content: `You are an assistant that take a description and style and generate a prompt that will be used later to generate images, make it a very long and descriptive explanation, and write a lot of things for the renderer like, if it's realistic describe the camera. Respond as JSON: {"prompt":"..."}`,
      },
      {
        role: 'user',
        content: `prompt: ${prompt}`,
      },
    ]);

    try {
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start >= 0 && end > start) {
        const parsed = JSON.parse(text.slice(start, end + 1));
        if (parsed?.prompt) {
          return String(parsed.prompt);
        }
      }
    } catch {
      // fall through
    }
    return text.trim();
  }
}
