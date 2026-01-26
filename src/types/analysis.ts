import { z } from 'zod';

export const CompetitorVideoSchema = z.object({
  id: z.string(),
  title: z.string(),
  channel: z.string(),
  views: z.number(),
  daysAgo: z.number(),
  vph: z.number().optional(), // Views Per Hour
  url: z.string().url(),
});

export type CompetitorVideo = z.infer<typeof CompetitorVideoSchema>;

export const CompetitorInputSchema = z.object({
  url: z.string().url('Must be a valid YouTube URL'),
});

export type CompetitorInputValues = z.infer<typeof CompetitorInputSchema>;

export interface StudioTopic {
  topic: string;
  volume?: 'High' | 'Medium' | 'Low';
  competition?: 'High' | 'Medium' | 'Low';
}

export interface TrendTopic {
  query: string;
  volume: number;
  status: 'Breakout' | 'Rising' | 'Stable';
  growth?: number; // Percentage
}

export interface CrossValidationResult {
  topic: string;
  sources: {
    studio: boolean;
    competitors: boolean;
    trends: boolean;
  };
  matchCount: number; // 1, 2, or 3
  score: number; // Calculated score
}
