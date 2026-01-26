'use server';

import { parseYouTubeStudioHTML } from '@/lib/services/parser.service';
import { StudioTopic } from '@/types/analysis';
import { z } from 'zod';

const parseSchema = z.object({
  file: z.instanceof(File, { message: 'File is required' }),
});

export type ParseState = {
  topics?: StudioTopic[];
  error?: string;
  success?: boolean;
};

export async function parseStudioAction(prevState: ParseState, formData: FormData): Promise<ParseState> {
  const file = formData.get('file');

  if (!file || !(file instanceof File)) {
    return { error: 'No file uploaded', success: false };
  }

  if (!file.name.endsWith('.html')) {
    return { error: 'Only .html files are allowed', success: false };
  }

  try {
    const text = await file.text();
    const topics = await parseYouTubeStudioHTML(text);
    return { topics, success: true };
  } catch (error) {
    console.error('Error parsing file:', error);
    return { error: 'Failed to parse file', success: false };
  }
}
