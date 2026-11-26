# PATCH: Composio social providers

Composio-first OAuth + publish for Facebook, Instagram, LinkedIn, YouTube, and X.

When `COMPOSIO_API_KEY` is set, `integration.manager` swaps those identifiers to Composio adapters. Native provider classes stay in the tree for upstream compatibility when the key is unset.

## Composio dashboard setup

1. Create a Composio project and API key.
2. Enable toolkits: Facebook, Instagram, LinkedIn, YouTube, and an X/Twitter toolkit that can **create posts** (not search-only X_MCP).
3. Create an Auth Config per toolkit (Composio-managed OAuth is fine).
4. Copy each auth config id into env:

```env
COMPOSIO_API_KEY=...
COMPOSIO_AUTH_FACEBOOK=ac_...
COMPOSIO_AUTH_INSTAGRAM=ac_...
COMPOSIO_AUTH_LINKEDIN=ac_...
COMPOSIO_AUTH_YOUTUBE=ac_...
COMPOSIO_AUTH_X=ac_...
# Optional overrides if tool slugs differ:
# COMPOSIO_X_POST_TOOL=TWITTER_CREATION_OF_A_POST
# COMPOSIO_YOUTUBE_UPLOAD_TOOL=YOUTUBE_UPLOAD_VIDEO
```

## Core hooks (search `PATCH:composio`)

- `libraries/nestjs-libraries/src/integrations/integration.manager.ts` — `applyComposioProviders(socialIntegrationList)`

## Re-apply after upstream sync

1. Keep this `patches/composio/` directory.
2. Re-apply the `applyComposioProviders` wrap on `socialIntegrationList` export/usages.
3. Ensure `@composio/core` is in root `package.json`.

## Smoke

```bash
npx tsx --tsconfig tsconfig.base.json libraries/nestjs-libraries/src/patches/composio/__smoke__/tool.map.smoke.ts
npx tsx --tsconfig tsconfig.base.json libraries/nestjs-libraries/src/patches/gemini/__smoke__/config.smoke.ts
```

## Limitations

- Media URLs must be publicly reachable for Meta/LinkedIn/YouTube tools.
- Plugs/analytics that need native tokens may not work on Composio channels.
- Scheduling still runs in Temporal; Composio publish happens at fire time.
- Composio `userId` during link is `postiz:pending:{identifier}:{state}`; tenant remount to `postiz:{orgId}:{userId}` can be added later if Composio requires stable tenant ids.

