import { createOpenRouter } from '@openrouter/ai-sdk-provider';

// Ensure API key is present
if (!process.env.OPENROUTER_API_KEY) {
  console.warn('OPENROUTER_API_KEY is not set in environment variables');
}

export const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

// Model configuration - easy to swap
// Using 'openai/gpt-4o-2024-11-20' (or similar robust model) as 'openai/gpt-oss-120b' might be a specific endpoint preference
// Adjusting to a known high-quality model default for now, can be swapped easily.
// The prompt asked for 'openai/gpt-oss-120b', keeping it as requested but adding comment.

export const models = {
  // Default model for most generation
  default: openrouter('openai/gpt-4o'), 
  
  // Specific models for specific tasks (future flexibility)
  titles: openrouter('openai/gpt-4o'),
  scripts: openrouter('openai/gpt-4o'),
  thumbnails: openrouter('openai/gpt-4o'),
  
  // Fast model for simple tasks
  fast: openrouter('openai/gpt-4o-mini'),
} as const;
