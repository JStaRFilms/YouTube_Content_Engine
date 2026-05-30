import { z } from 'zod';
import { evidenceSchema, toolRunSchema, type Evidence, type ToolRun, type YouTubePipelinePhase } from './workflow';

export const toolRunModeValues = ['manual', 'connected', 'scripted'] as const;
export type ToolRunMode = (typeof toolRunModeValues)[number];

export const toolAdapterSchema = z.object({
  name: z.string().min(1),
  runMode: z.enum(toolRunModeValues),
  authRequired: z.boolean(),
  inputSchema: z.custom<z.ZodTypeAny>((value) => value instanceof z.ZodType),
  outputSchema: z.custom<z.ZodTypeAny>((value) => value instanceof z.ZodType),
  provenanceLabel: z.string().min(1),
});

export type MockToolResult<TOutput> = {
  toolRun: ToolRun;
  rawOutput: TOutput;
  normalizedEvidence: Evidence[];
};

export interface ToolAdapter<TInput, TOutput> {
  name: string;
  runMode: ToolRunMode;
  authRequired: boolean;
  inputSchema: z.ZodType<TInput>;
  outputSchema: z.ZodType<TOutput>;
  provenanceLabel: string;
  run(args: { phase: YouTubePipelinePhase; input: TInput; startedAt: string; finishedAt: string }): MockToolResult<TOutput>;
}

const baseQueryInputSchema = z.object({
  ideaId: z.string().min(1),
  query: z.string().min(1),
});

const googleTrendsOutputSchema = z.object({
  query: z.string().min(1),
  demandScore: z.number().min(0).max(100),
  relatedTopics: z.array(z.string().min(1)).min(1),
});

const youtubeEvidenceOutputSchema = z.object({
  query: z.string().min(1),
  topVideos: z.array(z.object({ title: z.string().min(1), url: z.string().url(), viewsLabel: z.string().min(1) })).min(1),
});

const googleSearchOutputSchema = z.object({
  query: z.string().min(1),
  results: z.array(z.object({ title: z.string().min(1), url: z.string().url(), snippet: z.string().min(1) })).min(1),
});

const manualPasteInputSchema = z.object({
  ideaId: z.string().min(1),
  title: z.string().min(1),
  notes: z.string().min(1),
});

const manualPasteOutputSchema = z.object({
  title: z.string().min(1),
  notes: z.string().min(1),
});

const uploadInputSchema = z.object({
  ideaId: z.string().min(1),
  fileName: z.string().min(1),
  extractedText: z.string().min(1),
});

const uploadOutputSchema = z.object({
  fileName: z.string().min(1),
  extractedText: z.string().min(1),
});

function buildToolRun(params: {
  id: string;
  phase: YouTubePipelinePhase;
  toolName: string;
  runMode: ToolRunMode;
  input: unknown;
  output: unknown;
  startedAt: string;
  finishedAt: string;
  provenanceLabel: string;
}): ToolRun {
  return toolRunSchema.parse({
    ...params,
    status: 'succeeded',
  });
}

function buildEvidence(params: {
  id: string;
  ideaId: string;
  phase: YouTubePipelinePhase;
  kind: Evidence['kind'];
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
  summary: string;
  capturedAt: string;
  metadata?: Record<string, unknown>;
}): Evidence {
  return evidenceSchema.parse(params);
}

export const googleTrendsMockAdapter: ToolAdapter<z.infer<typeof baseQueryInputSchema>, z.infer<typeof googleTrendsOutputSchema>> = {
  name: 'google-trends-mock',
  runMode: 'manual',
  authRequired: false,
  inputSchema: baseQueryInputSchema,
  outputSchema: googleTrendsOutputSchema,
  provenanceLabel: 'Mock Google Trends dataset',
  run: ({ phase, input, startedAt, finishedAt }) => {
    const parsedInput = baseQueryInputSchema.parse(input);
    const rawOutput = googleTrendsOutputSchema.parse({
      query: parsedInput.query,
      demandScore: 78,
      relatedTopics: ['topic velocity', 'search seasonality'],
    });
    return {
      toolRun: buildToolRun({
        id: `tool-google-trends-${parsedInput.ideaId}`,
        phase,
        toolName: 'google-trends-mock',
        runMode: 'manual',
        input: parsedInput,
        output: rawOutput,
        startedAt,
        finishedAt,
        provenanceLabel: 'Mock Google Trends dataset',
      }),
      rawOutput,
      normalizedEvidence: [
        buildEvidence({
          id: `evidence-google-trends-${parsedInput.ideaId}`,
          ideaId: parsedInput.ideaId,
          phase,
          kind: 'trend_validation',
          title: `Trend validation for ${parsedInput.query}`,
          sourceLabel: 'Google Trends (mock)',
          summary: `Demand score ${rawOutput.demandScore}/100 with related topics ${rawOutput.relatedTopics.join(', ')}.`,
          capturedAt: finishedAt,
          metadata: rawOutput,
        }),
      ],
    };
  },
};

export const youtubeVidiqMockAdapter: ToolAdapter<z.infer<typeof baseQueryInputSchema>, z.infer<typeof youtubeEvidenceOutputSchema>> = {
  name: 'youtube-vidiq-mock',
  runMode: 'manual',
  authRequired: false,
  inputSchema: baseQueryInputSchema,
  outputSchema: youtubeEvidenceOutputSchema,
  provenanceLabel: 'Mock YouTube/VidIQ evidence',
  run: ({ phase, input, startedAt, finishedAt }) => {
    const parsedInput = baseQueryInputSchema.parse(input);
    const rawOutput = youtubeEvidenceOutputSchema.parse({
      query: parsedInput.query,
      topVideos: [{ title: `${parsedInput.query} outlier`, url: 'https://example.com/outlier', viewsLabel: '1.2M views' }],
    });
    return {
      toolRun: buildToolRun({
        id: `tool-youtube-vidiq-${parsedInput.ideaId}`,
        phase,
        toolName: 'youtube-vidiq-mock',
        runMode: 'manual',
        input: parsedInput,
        output: rawOutput,
        startedAt,
        finishedAt,
        provenanceLabel: 'Mock YouTube/VidIQ evidence',
      }),
      rawOutput,
      normalizedEvidence: [
        buildEvidence({
          id: `evidence-youtube-vidiq-${parsedInput.ideaId}`,
          ideaId: parsedInput.ideaId,
          phase,
          kind: 'competitor_outlier',
          title: `Outlier proof for ${parsedInput.query}`,
          sourceLabel: 'YouTube/VidIQ (mock)',
          sourceUrl: rawOutput.topVideos[0]?.url,
          summary: `${rawOutput.topVideos[0]?.title} reached ${rawOutput.topVideos[0]?.viewsLabel}.`,
          capturedAt: finishedAt,
          metadata: rawOutput,
        }),
      ],
    };
  },
};

export const googleSearchMockAdapter: ToolAdapter<z.infer<typeof baseQueryInputSchema>, z.infer<typeof googleSearchOutputSchema>> = {
  name: 'google-search-mock',
  runMode: 'manual',
  authRequired: false,
  inputSchema: baseQueryInputSchema,
  outputSchema: googleSearchOutputSchema,
  provenanceLabel: 'Mock Google search results',
  run: ({ phase, input, startedAt, finishedAt }) => {
    const parsedInput = baseQueryInputSchema.parse(input);
    const rawOutput = googleSearchOutputSchema.parse({
      query: parsedInput.query,
      results: [{ title: `${parsedInput.query} guide`, url: 'https://example.com/search-result', snippet: 'Search snippet supporting user demand.' }],
    });
    return {
      toolRun: buildToolRun({
        id: `tool-google-search-${parsedInput.ideaId}`,
        phase,
        toolName: 'google-search-mock',
        runMode: 'manual',
        input: parsedInput,
        output: rawOutput,
        startedAt,
        finishedAt,
        provenanceLabel: 'Mock Google search results',
      }),
      rawOutput,
      normalizedEvidence: [
        buildEvidence({
          id: `evidence-google-search-${parsedInput.ideaId}`,
          ideaId: parsedInput.ideaId,
          phase,
          kind: 'youtube_demand',
          title: `Demand signal for ${parsedInput.query}`,
          sourceLabel: 'Google Search (mock)',
          sourceUrl: rawOutput.results[0]?.url,
          summary: rawOutput.results[0]?.snippet ?? 'Search demand evidence',
          capturedAt: finishedAt,
          metadata: rawOutput,
        }),
      ],
    };
  },
};

export const manualPasteMockAdapter: ToolAdapter<z.infer<typeof manualPasteInputSchema>, z.infer<typeof manualPasteOutputSchema>> = {
  name: 'manual-paste-mock',
  runMode: 'manual',
  authRequired: false,
  inputSchema: manualPasteInputSchema,
  outputSchema: manualPasteOutputSchema,
  provenanceLabel: 'Manual pasted notes',
  run: ({ phase, input, startedAt, finishedAt }) => {
    const parsedInput = manualPasteInputSchema.parse(input);
    const rawOutput = manualPasteOutputSchema.parse({ title: parsedInput.title, notes: parsedInput.notes });
    return {
      toolRun: buildToolRun({
        id: `tool-manual-paste-${parsedInput.ideaId}`,
        phase,
        toolName: 'manual-paste-mock',
        runMode: 'manual',
        input: parsedInput,
        output: rawOutput,
        startedAt,
        finishedAt,
        provenanceLabel: 'Manual pasted notes',
      }),
      rawOutput,
      normalizedEvidence: [
        buildEvidence({
          id: `evidence-manual-paste-${parsedInput.ideaId}`,
          ideaId: parsedInput.ideaId,
          phase,
          kind: 'manual_note',
          title: parsedInput.title,
          sourceLabel: 'Manual paste',
          summary: parsedInput.notes,
          capturedAt: finishedAt,
          metadata: rawOutput,
        }),
      ],
    };
  },
};

export const uploadMockAdapter: ToolAdapter<z.infer<typeof uploadInputSchema>, z.infer<typeof uploadOutputSchema>> = {
  name: 'upload-mock',
  runMode: 'manual',
  authRequired: false,
  inputSchema: uploadInputSchema,
  outputSchema: uploadOutputSchema,
  provenanceLabel: 'Mock uploaded document',
  run: ({ phase, input, startedAt, finishedAt }) => {
    const parsedInput = uploadInputSchema.parse(input);
    const rawOutput = uploadOutputSchema.parse({ fileName: parsedInput.fileName, extractedText: parsedInput.extractedText });
    return {
      toolRun: buildToolRun({
        id: `tool-upload-${parsedInput.ideaId}`,
        phase,
        toolName: 'upload-mock',
        runMode: 'manual',
        input: parsedInput,
        output: rawOutput,
        startedAt,
        finishedAt,
        provenanceLabel: 'Mock uploaded document',
      }),
      rawOutput,
      normalizedEvidence: [
        buildEvidence({
          id: `evidence-upload-${parsedInput.ideaId}`,
          ideaId: parsedInput.ideaId,
          phase,
          kind: 'upload',
          title: parsedInput.fileName,
          sourceLabel: 'Upload (mock)',
          summary: parsedInput.extractedText,
          capturedAt: finishedAt,
          metadata: rawOutput,
        }),
      ],
    };
  },
};

export const mockedToolAdapters = {
  googleTrendsMockAdapter,
  youtubeVidiqMockAdapter,
  googleSearchMockAdapter,
  manualPasteMockAdapter,
  uploadMockAdapter,
} as const;
