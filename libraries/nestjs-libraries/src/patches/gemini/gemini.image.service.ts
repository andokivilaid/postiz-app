// PATCH:gemini — Nano Banana / Gemini image models
import { Injectable, Logger } from '@nestjs/common';
import {
  getGeminiClient,
  geminiImageModel,
} from '@gitroom/nestjs-libraries/patches/gemini/gemini.client';

@Injectable()
export class GeminiImageService {
  private readonly logger = new Logger(GeminiImageService.name);

  /**
   * Returns base64 image bytes (no data: prefix), matching OpenaiService.generateImage.
   */
  async generateImage(prompt: string, isVertical = false): Promise<string> {
    const ai = getGeminiClient();
    const model = geminiImageModel();
    const aspectRatio = isVertical ? '2:3' : '1:1';

    this.logger.log(`Generating image with ${model} (${aspectRatio})`);

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: {
          aspectRatio,
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      const inline = (part as { inlineData?: { data?: string; mimeType?: string } })
        .inlineData;
      if (inline?.data) {
        return inline.data;
      }
    }

    throw new Error('Gemini image generation returned no image data');
  }
}
