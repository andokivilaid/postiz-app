// PATCH:composio

export type ComposioToolkit =
  | 'facebook'
  | 'instagram'
  | 'linkedin'
  | 'youtube'
  | 'x';

const AUTH_ENV: Record<ComposioToolkit, string> = {
  facebook: 'COMPOSIO_AUTH_FACEBOOK',
  instagram: 'COMPOSIO_AUTH_INSTAGRAM',
  linkedin: 'COMPOSIO_AUTH_LINKEDIN',
  youtube: 'COMPOSIO_AUTH_YOUTUBE',
  x: 'COMPOSIO_AUTH_X',
};

export function isComposioEnabled(): boolean {
  return !!process.env.COMPOSIO_API_KEY?.trim();
}

export function getComposioApiKey(): string {
  const key = process.env.COMPOSIO_API_KEY?.trim();
  if (!key) {
    throw new Error('COMPOSIO_API_KEY is not set');
  }
  return key;
}

export function getComposioAuthConfigId(toolkit: ComposioToolkit): string {
  const envName = AUTH_ENV[toolkit];
  const id = process.env[envName]?.trim();
  if (!id) {
    throw new Error(
      `${envName} is required when COMPOSIO_API_KEY is set (Composio auth config id for ${toolkit})`
    );
  }
  return id;
}

export function composioUserId(organizationId: string, userId?: string): string {
  const prefix = process.env.COMPOSIO_USER_ID_PREFIX || 'postiz';
  return `${prefix}:${organizationId}:${userId || 'default'}`;
}

/** Postiz SocialProvider identifiers replaced when Composio is enabled */
export const COMPOSIO_PROVIDER_IDENTIFIERS = [
  'facebook',
  'instagram',
  'instagram-standalone',
  'linkedin',
  'linkedin-page',
  'youtube',
  'x',
] as const;
