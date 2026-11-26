// PATCH:gemini
import { Global, Module } from '@nestjs/common';
import { GeminiLlmService } from '@gitroom/nestjs-libraries/patches/gemini/gemini.llm.service';
import { GeminiImageService } from '@gitroom/nestjs-libraries/patches/gemini/gemini.image.service';
import { GeminiVideoService } from '@gitroom/nestjs-libraries/patches/gemini/gemini.video.service';
import { GeminiOmniVideo } from '@gitroom/nestjs-libraries/patches/gemini/gemini.omni.video';

@Global()
@Module({
  providers: [
    GeminiLlmService,
    GeminiImageService,
    GeminiVideoService,
    GeminiOmniVideo,
  ],
  exports: [
    GeminiLlmService,
    GeminiImageService,
    GeminiVideoService,
    GeminiOmniVideo,
  ],
})
export class GeminiPatchModule {}
