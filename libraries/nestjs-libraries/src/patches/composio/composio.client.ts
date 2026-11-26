// PATCH:composio
import { Composio } from '@composio/core';
import { getComposioApiKey } from '@gitroom/nestjs-libraries/patches/composio/composio.config';

let client: Composio | undefined;

export function getComposioClient(): Composio {
  if (!client) {
    client = new Composio({ apiKey: getComposioApiKey() });
  }
  return client;
}

export async function composioLink(
  userId: string,
  authConfigId: string,
  callbackUrl?: string
) {
  const composio = getComposioClient();
  const request = await composio.connectedAccounts.link(userId, authConfigId, {
    ...(callbackUrl ? { callbackUrl } : {}),
  } as any);
  return request;
}

export async function composioExecute(
  toolSlug: string,
  args: Record<string, unknown>,
  connectedAccountId: string
) {
  const composio = getComposioClient();
  // Prefer tools.execute with connected account scoping
  const tools = (composio as any).tools;
  if (tools?.execute) {
    return tools.execute(toolSlug, {
      arguments: args,
      connectedAccountId,
      dangerous: { disableCheck: true },
    });
  }
  throw new Error('Composio tools.execute is unavailable in this SDK version');
}
