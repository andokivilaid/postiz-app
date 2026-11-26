# Hostinger Postiz — Gemini + Composio env (deploy later)

Do **not** apply on the VPS until the custom image is built and swapped. This is the whitelist to add to both `/docker/postiz-tff3/.env` and `docker-compose.yml` `environment:` for the `postiz` service (slim compose today ignores `.env` keys not listed under `environment:`).

```env
# --- Gemini ---
LLM_PROVIDER=gemini
GOOGLE_GENERATIVE_AI_API_KEY=
# optional aliases / overrides:
# GEMINI_API_KEY=
GEMINI_TEXT_MODEL=gemini-2.5-flash
GEMINI_IMAGE_MODEL=gemini-3.1-flash-image
GEMINI_VIDEO_MODEL=gemini-omni-1.2-flash

# --- Composio (FB / IG / LI / YT / X) ---
COMPOSIO_API_KEY=
COMPOSIO_AUTH_FACEBOOK=
COMPOSIO_AUTH_INSTAGRAM=
COMPOSIO_AUTH_LINKEDIN=
COMPOSIO_AUTH_YOUTUBE=
COMPOSIO_AUTH_X=
# COMPOSIO_USER_ID_PREFIX=postiz
# COMPOSIO_X_POST_TOOL=TWITTER_CREATION_OF_A_POST
# COMPOSIO_YOUTUBE_UPLOAD_TOOL=YOUTUBE_UPLOAD_VIDEO
```

## Compose `environment:` entries to add

Mirror each key above under the `postiz` (and Temporal worker if it posts) service `environment:` block, e.g.:

```yaml
- LLM_PROVIDER=${LLM_PROVIDER}
- GOOGLE_GENERATIVE_AI_API_KEY=${GOOGLE_GENERATIVE_AI_API_KEY}
- GEMINI_TEXT_MODEL=${GEMINI_TEXT_MODEL}
- GEMINI_IMAGE_MODEL=${GEMINI_IMAGE_MODEL}
- GEMINI_VIDEO_MODEL=${GEMINI_VIDEO_MODEL}
- COMPOSIO_API_KEY=${COMPOSIO_API_KEY}
- COMPOSIO_AUTH_FACEBOOK=${COMPOSIO_AUTH_FACEBOOK}
- COMPOSIO_AUTH_INSTAGRAM=${COMPOSIO_AUTH_INSTAGRAM}
- COMPOSIO_AUTH_LINKEDIN=${COMPOSIO_AUTH_LINKEDIN}
- COMPOSIO_AUTH_YOUTUBE=${COMPOSIO_AUTH_YOUTUBE}
- COMPOSIO_AUTH_X=${COMPOSIO_AUTH_X}
```

After image swap: `docker compose up -d` (or recreate the postiz container) so the new env is injected.
