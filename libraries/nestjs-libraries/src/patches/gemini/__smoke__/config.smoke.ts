/**
 * Local smoke: Gemini config helpers + Composio registration gate.
 * Run: npx tsx libraries/nestjs-libraries/src/patches/gemini/__smoke__/config.smoke.ts
 */
import {
  getLlmProvider,
  isGeminiConfigured,
  geminiTextModel,
  geminiImageModel,
  geminiVideoModel,
} from '../gemini.config';
import { isComposioEnabled } from '../../composio/composio.config';
import { applyComposioProviders } from '../../composio/register';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    throw new Error(msg);
  }
}

const prev = { ...process.env };

try {
  process.env.LLM_PROVIDER = 'openai';
  delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  assert(getLlmProvider() === 'openai', 'default openai');
  assert(!isGeminiConfigured(), 'gemini off without key');

  process.env.LLM_PROVIDER = 'gemini';
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'test-key';
  assert(isGeminiConfigured(), 'gemini on');
  assert(geminiTextModel().length > 0, 'text model');
  assert(geminiImageModel().length > 0, 'image model');
  assert(geminiVideoModel().includes('omni') || geminiVideoModel().length > 0, 'video model');

  delete process.env.COMPOSIO_API_KEY;
  assert(!isComposioEnabled(), 'composio off');

  const fakeNative = [
    { identifier: 'facebook', name: 'FB' },
    { identifier: 'reddit', name: 'Reddit' },
  ] as any;
  const unchanged = applyComposioProviders(fakeNative);
  assert(unchanged[0].identifier === 'facebook', 'no swap without key');
  assert(unchanged[0].name === 'FB', 'native kept');

  process.env.COMPOSIO_API_KEY = 'ck_test';
  // Auth config ids required only when calling getComposioAuthConfigId;
  // applyComposioProviders only checks COMPOSIO_API_KEY.
  const swapped = applyComposioProviders(fakeNative);
  const fb = swapped.find((p: any) => p.identifier === 'facebook');
  assert(!!fb, 'facebook still present');
  assert(fb!.name !== 'FB', 'composio facebook swapped');
  assert(
    swapped.some((p: any) => p.identifier === 'reddit'),
    'reddit kept'
  );
  assert(
    swapped.some((p: any) => p.identifier === 'x'),
    'composio x added when missing from native list'
  );

  console.log('gemini/composio config smoke OK');
} finally {
  for (const k of Object.keys(process.env)) {
    if (!(k in prev)) {
      delete process.env[k];
    }
  }
  Object.assign(process.env, prev);
}
