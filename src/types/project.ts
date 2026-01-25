import { z } from 'zod';

export const ProjectCreateSchema = z.object({
  title: z.string().min(1, 'Project name is required').max(200),
  niche: z.string().min(1, 'Niche is required'),
  keywords: z.string().optional(),
});

export type ProjectCreateInput = z.infer<typeof ProjectCreateSchema>;
