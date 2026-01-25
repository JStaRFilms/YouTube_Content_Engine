import { z } from 'zod';

export const ProjectCreateSchema = z.object({
  title: z.string().min(1).max(200),
  niche: z.string().optional(),
});

export const AvatarSchema = z.object({
  who: z.string().min(10),
  objection: z.string().min(10),
  stakes: z.string().min(10),
  transformation: z.string().min(10),
});

export type ProjectCreateInput = z.infer<typeof ProjectCreateSchema>;
export type AvatarDefinition = z.infer<typeof AvatarSchema>;

export enum Phase {
  STRATEGY = 'STRATEGY',
  PACKAGING = 'PACKAGING',
  SCRIPTING = 'SCRIPTING',
  SHORTS = 'SHORTS',
  PRODUCTION = 'PRODUCTION',
  DISTRIBUTION = 'DISTRIBUTION'
}
