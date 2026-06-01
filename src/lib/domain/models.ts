import { z } from 'zod';

export const DEFAULT_AI_PROVIDER = 'openrouter' as const;
export const DEFAULT_OPENROUTER_MODEL = 'openrouter/owl-alpha';

export const aiModelConfigSchema = z.object({
  provider: z.literal(DEFAULT_AI_PROVIDER).default(DEFAULT_AI_PROVIDER),
  model: z.string().min(1).default(DEFAULT_OPENROUTER_MODEL),
  appName: z.string().min(1).default('YouTube Content Engine'),
  appUrl: z.string().min(1).default('https://local.youtube-content-engine'),
});

export type AiModelConfig = z.infer<typeof aiModelConfigSchema>;

export function loadAiModelConfig(env: Record<string, string | undefined> = process.env): AiModelConfig {
  return aiModelConfigSchema.parse({
    provider: env.AI_PROVIDER,
    model: env.AI_MODEL,
    appName: env.OPENROUTER_APP_NAME,
    appUrl: env.OPENROUTER_APP_URL,
  });
}

export function getConfiguredModelName(env: Record<string, string | undefined> = process.env): string {
  return loadAiModelConfig(env).model;
}
