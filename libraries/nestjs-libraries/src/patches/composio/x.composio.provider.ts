// PATCH:composio
import {
  PostDetails,
  PostResponse,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { Integration } from '@prisma/client';
import { ComposioBaseProvider } from '@gitroom/nestjs-libraries/patches/composio/composio.base.provider';
import { xCreateArgs } from '@gitroom/nestjs-libraries/patches/composio/tool.map';
import { Rules } from '@gitroom/nestjs-libraries/chat/rules.description.decorator';

@Rules(
  'X (Twitter) posts via Composio. Set COMPOSIO_X_POST_TOOL if your toolkit uses a different write slug than TWITTER_CREATION_OF_A_POST. X_MCP search-only toolkits cannot publish.'
)
export class XComposioProvider extends ComposioBaseProvider {
  identifier = 'x';
  name = 'X';
  toolkit = 'x' as const;
  override maxLength() {
    return 280;
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails[],
    integration: Integration
  ): Promise<PostResponse[]> {
    const { tool, args } = xCreateArgs(postDetails);
    const result = await this.runTool(accessToken, tool, args);
    return [this.mapPostResponse(postDetails[0], result)];
  }
}
