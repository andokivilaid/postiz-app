// PATCH:composio — swap native providers when COMPOSIO_API_KEY is set
import { SocialProvider } from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { SocialAbstract } from '@gitroom/nestjs-libraries/integrations/social.abstract';
import {
  COMPOSIO_PROVIDER_IDENTIFIERS,
  isComposioEnabled,
} from '@gitroom/nestjs-libraries/patches/composio/composio.config';
import { FacebookComposioProvider } from '@gitroom/nestjs-libraries/patches/composio/facebook.composio.provider';
import {
  InstagramComposioProvider,
  InstagramStandaloneComposioProvider,
} from '@gitroom/nestjs-libraries/patches/composio/instagram.composio.provider';
import {
  LinkedinComposioProvider,
  LinkedinPageComposioProvider,
} from '@gitroom/nestjs-libraries/patches/composio/linkedin.composio.provider';
import { YoutubeComposioProvider } from '@gitroom/nestjs-libraries/patches/composio/youtube.composio.provider';
import { XComposioProvider } from '@gitroom/nestjs-libraries/patches/composio/x.composio.provider';

const composioProviders: Array<SocialAbstract & SocialProvider> = [
  new FacebookComposioProvider(),
  new InstagramComposioProvider(),
  new InstagramStandaloneComposioProvider(),
  new LinkedinComposioProvider(),
  new LinkedinPageComposioProvider(),
  new YoutubeComposioProvider(),
  new XComposioProvider(),
];

/**
 * Returns a new socialIntegrationList with Composio adapters replacing
 * facebook / instagram / linkedin / youtube / x when enabled.
 */
export function applyComposioProviders(
  list: Array<SocialAbstract & SocialProvider>
): Array<SocialAbstract & SocialProvider> {
  if (!isComposioEnabled()) {
    return list;
  }

  const byId = new Map(composioProviders.map((p) => [p.identifier, p]));
  const replaced = new Set<string>();

  const next = list.map((provider) => {
    const swap = byId.get(provider.identifier);
    if (swap) {
      replaced.add(provider.identifier);
      return swap;
    }
    return provider;
  });

  for (const id of COMPOSIO_PROVIDER_IDENTIFIERS) {
    if (!replaced.has(id) && byId.has(id)) {
      next.unshift(byId.get(id)!);
      replaced.add(id);
    }
  }

  return next;
}
