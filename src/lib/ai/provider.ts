import { createOpenRouter } from '@openrouter/ai-sdk-provider';

export const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

// ============================================
// MODEL CONFIGURATION - CHANGE HERE ONLY
// ============================================
export const DEFAULT_MODEL = 'openai/gpt-oss-120b:free';

// Available models (switch DEFAULT_MODEL to any of these)
export const MODELS = {
  free: 'openai/gpt-oss-120b:free',        // Default - Free tier
  claude: 'anthropic/claude-sonnet-4-20250514', // Placeholder for latest sonnet
  gpt4: 'openai/gpt-4o',
  gemini: 'google/gemini-2.0-flash-001',
} as const;

// Helper to get model instance
export const getModel = (modelId?: string) => 
  openrouter(modelId ?? DEFAULT_MODEL);

// Default model instance (use this everywhere)
export const model = openrouter(DEFAULT_MODEL);
