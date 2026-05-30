import { z } from 'zod';
import { ParsedTopic } from '@/lib/services/parser.service';
import { CompetitorVideo } from './analysis';

export const TopicInputSchema = z.object({
  niche: z.string().min(3, "Niche must be at least 3 characters"),
  pastTopics: z.string().optional(),
  seedIdeas: z.array(z.object({
    value: z.string().min(5, "Idea must be at least 5 characters")
  })).min(3, "Provide at least 3 ideas").max(5),
});

export type TopicInputValues = z.infer<typeof TopicInputSchema>;

export interface WizardData extends Partial<TopicInputValues> {
  researchTopics?: ParsedTopic[];
  competitors?: CompetitorVideo[];
}

export interface WizardState {
  currentStep: number;
  data: WizardData;
}

export type WizardAction =
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'UPDATE_DATA'; payload: Partial<WizardData> }
  | { type: 'SET_STEP'; payload: number };
