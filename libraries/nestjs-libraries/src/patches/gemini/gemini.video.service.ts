// PATCH:gemini — Gemini Omni Flash video (Veo successor in Gemini API)
import { Injectable, Logger } from '@nestjs/common';
import {
  getGeminiClient,
  geminiVideoModel,
} from '@gitroom/nestjs-libraries/patches/gemini/gemini.client';
import { timer } from '@gitroom/helpers/utils/timer';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class GeminiVideoService {
  private readonly logger = new Logger(GeminiVideoService.name);

  /**
   * Generate a short clip via Omni Flash and return a local file URL path
   * under uploads (caller may re-upload to storage).
   */
  async generateVideo(
    prompt: string,
    output: 'vertical' | 'horizontal' = 'horizontal',
    durationSeconds = 8
  ): Promise<string> {
    const ai = getGeminiClient();
    const model = geminiVideoModel();
    const duration = Math.min(15, Math.max(3, Math.round(durationSeconds)));

    this.logger.log(`Generating video with ${model} (${duration}s, ${output})`);

    // Prefer interactions API when available; fall back to generateContent.
    const aiAny = ai as any;
    if (typeof aiAny.interactions?.create === 'function') {
      return this.generateViaInteractions(aiAny, model, prompt, output, duration);
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        // Omni models accept video modality via response config when supported
        responseModalities: ['TEXT', 'VIDEO'] as any,
      },
    });

    const url = await this.extractVideoUrlOrBytes(response);
    if (!url) {
      throw new Error('Gemini Omni video generation returned no video');
    }
    return url;
  }

  private async generateViaInteractions(
    ai: any,
    model: string,
    prompt: string,
    output: 'vertical' | 'horizontal',
    duration: number
  ): Promise<string> {
    let interaction = await ai.interactions.create({
      model,
      input: prompt,
      tools: [
        {
          type: 'video_gen',
          video: {
            aspectRatio: output === 'vertical' ? '9:16' : '16:9',
            durationSeconds: duration,
          },
        },
      ],
    });

    const maxAttempts = 90;
    for (let i = 0; i < maxAttempts; i++) {
      const status = interaction?.status || interaction?.state;
      if (status === 'completed' || status === 'COMPLETED' || interaction?.done) {
        const url = await this.extractFromInteraction(interaction);
        if (!url) {
          throw new Error('Gemini Omni interaction completed without video');
        }
        return url;
      }
      if (status === 'failed' || status === 'FAILED') {
        throw new Error(
          `Gemini Omni video failed: ${JSON.stringify(interaction?.error || interaction)}`
        );
      }
      await timer(2000);
      const id = interaction?.id || interaction?.name;
      if (!id || typeof ai.interactions?.get !== 'function') {
        break;
      }
      interaction = await ai.interactions.get(id);
    }

    throw new Error('Gemini Omni video timed out');
  }

  private async extractFromInteraction(interaction: any): Promise<string | undefined> {
    const outputs =
      interaction?.outputs ||
      interaction?.response?.outputs ||
      interaction?.result?.outputs ||
      [];
    for (const out of outputs) {
      if (out?.type === 'video' || out?.video || out?.uri || out?.url) {
        const remote = out.uri || out.url || out.video?.uri || out.video?.url;
        if (remote) {
          return remote;
        }
        const bytes = out.data || out.video?.data;
        if (bytes) {
          return this.writeTempVideo(Buffer.from(bytes, 'base64'));
        }
      }
    }
    return this.extractVideoUrlOrBytes(interaction);
  }

  private async extractVideoUrlOrBytes(response: any): Promise<string | undefined> {
    const parts = response?.candidates?.[0]?.content?.parts || response?.parts || [];
    for (const part of parts) {
      const fileData = part.fileData || part.videoMetadata;
      if (fileData?.fileUri) {
        return fileData.fileUri;
      }
      const inline = part.inlineData;
      if (inline?.data && String(inline.mimeType || '').startsWith('video')) {
        return this.writeTempVideo(Buffer.from(inline.data, 'base64'));
      }
    }
    if (response?.video?.uri) {
      return response.video.uri;
    }
    return undefined;
  }

  private writeTempVideo(buf: Buffer): string {
    const dir = process.env.UPLOAD_DIRECTORY || '/tmp/postiz-gemini-video';
    mkdirSync(dir, { recursive: true });
    const path = join(dir, `gemini-omni-${randomUUID()}.mp4`);
    writeFileSync(path, buf);
    return path;
  }
}
