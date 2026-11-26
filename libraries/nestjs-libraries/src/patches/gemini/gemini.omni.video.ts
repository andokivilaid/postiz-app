// PATCH:gemini — VideoManager registration for composer AI Video
import {
  URL,
  Video,
  VideoAbstract,
} from '@gitroom/nestjs-libraries/videos/video.interface';
import { IsOptional, IsString } from 'class-validator';
import { GeminiVideoService } from '@gitroom/nestjs-libraries/patches/gemini/gemini.video.service';
import { isGeminiConfigured } from '@gitroom/nestjs-libraries/patches/gemini/gemini.config';

class GeminiOmniParams {
  @IsString()
  prompt: string;

  @IsOptional()
  @IsString()
  duration?: string;
}

@Video({
  identifier: 'gemini-omni',
  title: 'Gemini Omni Flash (Google)',
  description:
    'Generate 3–15s clips with Google Gemini Omni Flash (text-to-video).',
  placement: 'text-to-image',
  dto: GeminiOmniParams,
  tools: [],
  trial: false,
  available: isGeminiConfigured(),
})
export class GeminiOmniVideo extends VideoAbstract<GeminiOmniParams> {
  override dto = GeminiOmniParams;
  private _video = new GeminiVideoService();

  async process(
    output: 'vertical' | 'horizontal',
    customParams: GeminiOmniParams
  ): Promise<URL> {
    const duration = customParams.duration
      ? Number(customParams.duration)
      : 8;
    return this._video.generateVideo(
      customParams.prompt,
      output,
      Number.isFinite(duration) ? duration : 8
    );
  }
}
