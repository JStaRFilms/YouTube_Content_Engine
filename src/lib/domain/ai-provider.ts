import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { z } from 'zod';
import { DEFAULT_OPENROUTER_MODEL, loadAiModelConfig } from './models';

export const supportedAiProviders = ['openrouter'] as const;
export type SupportedAiProvider = (typeof supportedAiProviders)[number];

export const aiProviderConfigSchema = z.object({
  provider: z.enum(supportedAiProviders).default('openrouter'),
  model: z.string().min(1).default(DEFAULT_OPENROUTER_MODEL),
  openRouterApiKey: z.string().min(1).optional(),
  appName: z.string().min(1).default('YouTube Content Engine'),
  appUrl: z.string().min(1).default('https://local.youtube-content-engine'),
});

export type AiProviderConfig = z.infer<typeof aiProviderConfigSchema>;

export function loadAiProviderConfig(env: Record<string, string | undefined> = process.env): AiProviderConfig {
  const modelConfig = loadAiModelConfig(env);
  return aiProviderConfigSchema.parse({
    provider: modelConfig.provider,
    model: modelConfig.model,
    openRouterApiKey: env.OPENROUTER_API_KEY,
    appName: modelConfig.appName,
    appUrl: modelConfig.appUrl,
  });
}

export function assertLiveAiEnabled(config: AiProviderConfig): AiProviderConfig & { openRouterApiKey: string } {
  if (config.provider === 'openrouter' && !config.openRouterApiKey) {
    throw new Error('OPENROUTER_API_KEY is required to enable live AI with the OpenRouter provider.');
  }

  return config as AiProviderConfig & { openRouterApiKey: string };
}

export function createAiLanguageModel(config: AiProviderConfig) {
  switch (config.provider) {
    case 'openrouter': {
      const liveConfig = assertLiveAiEnabled(config);
      const openrouter = createOpenRouter({
        apiKey: liveConfig.openRouterApiKey,
        appName: liveConfig.appName,
        appUrl: liveConfig.appUrl,
      });

      return openrouter(liveConfig.model);
    }
  }
}
