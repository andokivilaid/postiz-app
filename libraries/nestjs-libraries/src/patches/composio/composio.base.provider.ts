// PATCH:composio — shared SocialProvider OAuth + execute helpers
import {
  AuthTokenDetails,
  PostDetails,
  PostResponse,
  SocialProvider,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import {
  BadBody,
  SocialAbstract,
} from '@gitroom/nestjs-libraries/integrations/social.abstract';
import { makeSecureId } from '@gitroom/nestjs-libraries/services/make.secure.id';
import dayjs from 'dayjs';
import { Integration } from '@prisma/client';
import {
  ComposioToolkit,
  getComposioAuthConfigId,
} from '@gitroom/nestjs-libraries/patches/composio/composio.config';
import {
  composioExecute,
  composioLink,
  getComposioClient,
} from '@gitroom/nestjs-libraries/patches/composio/composio.client';

type LinkMeta = {
  connectedAccountId: string;
  userId: string;
  toolkit: ComposioToolkit;
};

export abstract class ComposioBaseProvider
  extends SocialAbstract
  implements SocialProvider
{
  abstract identifier: string;
  abstract name: string;
  abstract toolkit: ComposioToolkit;
  isBetweenSteps = false;
  editor = 'normal' as const;
  scopes = [] as string[];
  override maxConcurrentJob = 20;

  maxLength() {
    return 5000;
  }

  protected callbackPath(): string {
    return `${process.env.FRONTEND_URL}/integrations/social/${this.identifier}`;
  }

  async generateAuthUrl() {
    const state = makeSecureId(8);
    const userId = `postiz:pending:${this.identifier}:${state}`;
    const authConfigId = getComposioAuthConfigId(this.toolkit);
    const request = await composioLink(userId, authConfigId, this.callbackPath());
    const connectedAccountId =
      (request as any).id ||
      (request as any).connectedAccountId ||
      (request as any).connected_account_id;

    if (!connectedAccountId || !(request as any).redirectUrl) {
      throw new Error(
        `Composio link() did not return id/redirectUrl for ${this.toolkit}`
      );
    }

    const meta: LinkMeta = {
      connectedAccountId,
      userId,
      toolkit: this.toolkit,
    };

    return {
      url: (request as any).redirectUrl as string,
      codeVerifier: Buffer.from(JSON.stringify(meta)).toString('base64url'),
      state,
    };
  }

  async authenticate(params: {
    code: string;
    codeVerifier: string;
    refresh?: string;
  }): Promise<AuthTokenDetails | string> {
    try {
      const meta: LinkMeta = JSON.parse(
        Buffer.from(params.codeVerifier, 'base64url').toString('utf8')
      );
      const composio = getComposioClient();
      const account = await composio.connectedAccounts.waitForConnection(
        meta.connectedAccountId,
        120_000
      );

      const id = (account as any).id || meta.connectedAccountId;
      const toolkitSlug =
        (account as any).toolkit?.slug || meta.toolkit || this.toolkit;

      return {
        id,
        name: `${this.name} (${toolkitSlug})`,
        accessToken: id,
        refreshToken: meta.userId,
        expiresIn: dayjs().add(10, 'years').unix() - dayjs().unix(),
        picture: '',
        username: id,
        additionalSettings: [
          {
            title: 'composio_user_id',
            description: 'Composio external user id used for this link',
            type: 'text',
            value: meta.userId,
          },
          {
            title: 'composio_toolkit',
            description: 'Composio toolkit slug',
            type: 'text',
            value: toolkitSlug,
          },
        ],
      };
    } catch (err: any) {
      return err?.message || 'Composio authentication failed';
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokenDetails> {
    return {
      id: '',
      name: '',
      accessToken: '',
      refreshToken,
      expiresIn: dayjs().add(10, 'years').unix() - dayjs().unix(),
      picture: '',
      username: '',
    };
  }

  protected async runTool(
    connectedAccountId: string,
    tool: string,
    args: Record<string, unknown>
  ): Promise<any> {
    try {
      return await composioExecute(tool, args, connectedAccountId);
    } catch (err: any) {
      throw new BadBody(
        this.identifier,
        JSON.stringify({ error: err?.message || String(err) }),
        JSON.stringify(args),
        err?.message || 'Composio tool execution failed'
      );
    }
  }

  protected mapPostResponse(
    post: PostDetails,
    result: any
  ): PostResponse {
    const data = result?.data || result?.response || result || {};
    const postId =
      data.id ||
      data.post_id ||
      data.postId ||
      data.media_id ||
      data.share_id ||
      makeSecureId(12);
    const releaseURL =
      data.url ||
      data.permalink ||
      data.releaseURL ||
      data.html_url ||
      '';

    return {
      id: post.id,
      postId: String(postId),
      releaseURL: String(releaseURL),
      status: 'completed',
    };
  }

  abstract post(
    id: string,
    accessToken: string,
    postDetails: PostDetails[],
    integration: Integration
  ): Promise<PostResponse[]>;
}
