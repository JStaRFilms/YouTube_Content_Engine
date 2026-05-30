import { createOpenRouter } from '@openrouter/ai-sdk-provider';

// Check if API key exists
const apiKey = process.env.OPENROUTER_API_KEY;

if (!apiKey) {
  console.warn('[AI Provider] OPENROUTER_API_KEY is not set');
}

export const openrouter = createOpenRouter({
  apiKey: apiKey || '',
});

// Valid OpenRouter model IDs - see https://openrouter.ai/models
export const models = {
  // Default model for most generation (cheap and fast)
  default: openrouter('z-ai/glm-4.5-air:free'),

  // Specific models for specific tasks (future flexibility)
  titles: openrouter('z-ai/glm-4.5-air:free'),
  scripts: openrouter('z-ai/glm-4.5-air:free'),
  thumbnails: openrouter('z-ai/glm-4.5-air:free'),

  // Fast model for simple tasks
  fast: openrouter('z-ai/glm-4.5-air:free'),
} as const;
