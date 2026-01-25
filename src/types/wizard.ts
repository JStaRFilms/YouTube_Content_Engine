import { z } from 'zod';

export const TopicInputSchema = z.object({
  niche: z.string().min(3, "Niche must be at least 3 characters"),
  pastTopics: z.string().optional(),
  seedIdeas: z.array(z.object({
    value: z.string().min(5, "Idea must be at least 5 characters")
  })).min(3, "Provide at least 3 ideas").max(5),
});

export type TopicInputValues = z.infer<typeof TopicInputSchema>;

export interface WizardState {
  currentStep: number;
  data: Partial<TopicInputValues>; // Will expand as we add more steps
}
