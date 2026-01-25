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
