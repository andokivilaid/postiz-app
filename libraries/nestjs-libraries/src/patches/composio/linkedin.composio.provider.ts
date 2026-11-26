// PATCH:composio
import {
  PostDetails,
  PostResponse,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { Integration } from '@prisma/client';
import { ComposioBaseProvider } from '@gitroom/nestjs-libraries/patches/composio/composio.base.provider';
import { linkedinCreateArgs } from '@gitroom/nestjs-libraries/patches/composio/tool.map';
import { Rules } from '@gitroom/nestjs-libraries/chat/rules.description.decorator';

@Rules(
  'LinkedIn posts via Composio. Author URN is resolved from the connected account (person or organization).'
)
export class LinkedinComposioProvider extends ComposioBaseProvider {
  identifier = 'linkedin';
  name = 'LinkedIn';
  toolkit = 'linkedin' as const;
  override maxLength() {
    return 3000;
  }

  protected async resolveAuthor(accessToken: string, integration: Integration) {
    if (integration.internalId?.startsWith('urn:li:')) {
      return integration.internalId;
    }
    try {
      const info = await this.runTool(accessToken, 'LINKEDIN_GET_MY_INFO', {});
      const personId =
        info?.data?.id ||
        info?.data?.sub ||
        info?.id ||
        info?.data?.author ||
        integration.internalId;
      if (personId?.startsWith('urn:li:')) {
        return personId;
      }
      return `urn:li:person:${personId}`;
    } catch {
      return `urn:li:person:${integration.internalId || integration.profile}`;
    }
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails[],
    integration: Integration
  ): Promise<PostResponse[]> {
    const author = await this.resolveAuthor(accessToken, integration);
    const { tool, args } = linkedinCreateArgs(postDetails, author);
    const result = await this.runTool(accessToken, tool, args);
    return [this.mapPostResponse(postDetails[0], result)];
  }
}

export class LinkedinPageComposioProvider extends LinkedinComposioProvider {
  override identifier = 'linkedin-page';
  override name = 'LinkedIn Page';

  protected override async resolveAuthor(
    accessToken: string,
    integration: Integration
  ) {
    if (integration.internalId?.startsWith('urn:li:organization')) {
      return integration.internalId;
    }
    if (integration.internalId?.startsWith('urn:li:')) {
      return integration.internalId;
    }
    return `urn:li:organization:${integration.internalId}`;
  }
}
