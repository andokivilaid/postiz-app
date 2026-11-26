import { Global, Module } from '@nestjs/common';
import { ImagesSlides } from '@gitroom/nestjs-libraries/videos/images-slides/images.slides';
import { VideoManager } from '@gitroom/nestjs-libraries/videos/video.manager';
import { Seedance } from '@gitroom/nestjs-libraries/videos/seedance/seedance';
// PATCH:gemini
import { GeminiOmniVideo } from '@gitroom/nestjs-libraries/patches/gemini/gemini.omni.video';
import { GeminiVideoService } from '@gitroom/nestjs-libraries/patches/gemini/gemini.video.service';

@Global()
@Module({
  providers: [
    ImagesSlides,
    Seedance,
    VideoManager,
    // PATCH:gemini
    GeminiVideoService,
    GeminiOmniVideo,
  ],
  get exports() {
    return this.providers;
  },
})
export class VideoModule {}
