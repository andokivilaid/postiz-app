// PATCH:composio
import {
  PostDetails,
  PostResponse,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { Integration } from '@prisma/client';
import { ComposioBaseProvider } from '@gitroom/nestjs-libraries/patches/composio/composio.base.provider';
import { youtubeUploadArgs } from '@gitroom/nestjs-libraries/patches/composio/tool.map';
import { Rules } from '@gitroom/nestjs-libraries/chat/rules.description.decorator';

@Rules(
  'YouTube uploads via Composio. Attach a publicly reachable video URL. Title is taken from settings.title when present.'
)
export class YoutubeComposioProvider extends ComposioBaseProvider {
  identifier = 'youtube';
  name = 'YouTube';
  toolkit = 'youtube' as const;
  override maxLength() {
    return 5000;
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails[],
    integration: Integration
  ): Promise<PostResponse[]> {
    const { tool, args } = youtubeUploadArgs(postDetails);
    if (!args.video_url) {
      throw new Error('YouTube Composio post requires a video attachment URL');
    }
    const slug = process.env.COMPOSIO_YOUTUBE_UPLOAD_TOOL || tool;
    const result = await this.runTool(accessToken, slug, args);
    return [this.mapPostResponse(postDetails[0], result)];
  }
}
