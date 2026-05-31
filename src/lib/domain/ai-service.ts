import { generateText, type LanguageModel } from 'ai';
import { z } from 'zod';
import { createAiLanguageModel, loadAiProviderConfig, type AiProviderConfig } from './ai-provider';

export const aiTextRequestSchema = z.object({
  system: z.string().min(1).optional(),
  prompt: z.string().min(1),
  maxOutputTokens: z.number().int().positive().optional(),
  temperature: z.number().min(0).max(2).optional(),
});

export type AiTextRequest = z.infer<typeof aiTextRequestSchema>;

export const aiTextResultSchema = z.object({
  provider: z.string().min(1),
  model: z.string().min(1),
  text: z.string(),
  finishReason: z.string().nullable(),
  usage: z.object({
    inputTokens: z.number().int().nonnegative().nullable(),
    outputTokens: z.number().int().nonnegative().nullable(),
    totalTokens: z.number().int().nonnegative().nullable(),
  }),
});

export type AiTextResult = z.infer<typeof aiTextResultSchema>;

export interface AiTextService {
  generateText(request: AiTextRequest): Promise<AiTextResult>;
}

export function createAiTextService(options: { config?: AiProviderConfig; model?: LanguageModel } = {}): AiTextService {
  const config = options.config ?? loadAiProviderConfig();
  const model = options.model ?? createAiLanguageModel(config);

  return {
    async generateText(request) {
      const parsedRequest = aiTextRequestSchema.parse(request);
      const response = await generateText({
        model,
        system: parsedRequest.system,
        prompt: parsedRequest.prompt,
        maxOutputTokens: parsedRequest.maxOutputTokens,
        temperature: parsedRequest.temperature,
      });

      return aiTextResultSchema.parse({
        provider: config.provider,
        model: config.model,
        text: response.text,
        finishReason: response.finishReason ?? null,
        usage: {
          inputTokens: response.usage?.inputTokens ?? null,
          outputTokens: response.usage?.outputTokens ?? null,
          totalTokens: response.usage?.totalTokens ?? null,
        },
      });
    },
  };
}
