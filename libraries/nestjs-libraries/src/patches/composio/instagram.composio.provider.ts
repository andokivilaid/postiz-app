// PATCH:composio
import {
  PostDetails,
  PostResponse,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { Integration } from '@prisma/client';
import { ComposioBaseProvider } from '@gitroom/nestjs-libraries/patches/composio/composio.base.provider';
import { instagramPublishArgs } from '@gitroom/nestjs-libraries/patches/composio/tool.map';
import { Rules } from '@gitroom/nestjs-libraries/chat/rules.description.decorator';
import { timer } from '@gitroom/helpers/utils/timer';

@Rules(
  'Instagram via Composio (Business/Creator). Image or Reel URL must be publicly reachable. Creates a media container then publishes it.'
)
export class InstagramComposioProvider extends ComposioBaseProvider {
  identifier = 'instagram';
  name = 'Instagram';
  toolkit = 'instagram' as const;
  override maxLength() {
    return 2200;
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails[],
    integration: Integration
  ): Promise<PostResponse[]> {
    const igUserId = integration.internalId || 'me';
    const mapped = instagramPublishArgs(postDetails, igUserId);
    const created = await this.runTool(
      accessToken,
      mapped.createTool,
      mapped.createArgs
    );
    const creationId =
      created?.data?.id ||
      created?.id ||
      created?.data?.container_id ||
      created?.container_id;
    if (!creationId) {
      throw new Error('Instagram Composio create container returned no id');
    }
    await timer(2000);
    const published = await this.runTool(accessToken, mapped.publishTool, {
      ig_user_id: igUserId,
      creation_id: creationId,
    });
    return [this.mapPostResponse(postDetails[0], published)];
  }
}

/** Same toolkit; keeps standalone UI identifier available under Composio */
export class InstagramStandaloneComposioProvider extends InstagramComposioProvider {
  override identifier = 'instagram-standalone';
  override name = 'Instagram (Standalone)';
}
