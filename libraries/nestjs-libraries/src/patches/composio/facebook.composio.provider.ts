// PATCH:composio
import {
  PostDetails,
  PostResponse,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { Integration } from '@prisma/client';
import { ComposioBaseProvider } from '@gitroom/nestjs-libraries/patches/composio/composio.base.provider';
import { facebookCreateArgs } from '@gitroom/nestjs-libraries/patches/composio/tool.map';
import { Rules } from '@gitroom/nestjs-libraries/chat/rules.description.decorator';

@Rules(
  'Facebook Page posts via Composio. Prefer text, photo, multi-photo, or video. Page id comes from the connected Composio account when available.'
)
export class FacebookComposioProvider extends ComposioBaseProvider {
  identifier = 'facebook';
  name = 'Facebook Page';
  toolkit = 'facebook' as const;
  override maxLength() {
    return 63206;
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails[],
    integration: Integration
  ): Promise<PostResponse[]> {
    const pageId = integration.internalId || id;
    const { tool, args } = facebookCreateArgs(postDetails, pageId);
    const result = await this.runTool(accessToken, tool, {
      ...args,
      page_id: args.page_id || pageId,
    });
    return [this.mapPostResponse(postDetails[0], result)];
  }
}
