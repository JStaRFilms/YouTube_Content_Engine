import { relations, sql } from 'drizzle-orm';
import { integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const channels = pgTable('channels', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  niche: text('niche').notNull(),
  audience: text('audience').notNull(),
  goals: jsonb('goals').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  constraints: jsonb('constraints').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  tone: text('tone').notNull(),
  offer: text('offer'),
  competitors: jsonb('competitors').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  publishingCadence: text('publishing_cadence').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull(),
});

export const ideas = pgTable('ideas', {
  id: text('id').primaryKey(),
  channelId: text('channel_id').notNull().references(() => channels.id, { onDelete: 'restrict' }),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  hypothesis: text('hypothesis').notNull(),
  currentPhase: text('current_phase').notNull(),
  jobStatus: text('job_status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull(),
});

export const evidences = pgTable('evidences', {
  id: text('id').primaryKey(),
  ideaId: text('idea_id').notNull().references(() => ideas.id, { onDelete: 'restrict' }),
  phase: text('phase'),
  kind: text('kind').notNull(),
  title: text('title').notNull(),
  sourceLabel: text('source_label').notNull(),
  sourceUrl: text('source_url'),
  summary: text('summary').notNull(),
  capturedAt: timestamp('captured_at', { withTimezone: true, mode: 'date' }).notNull(),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
});

export const artifacts = pgTable('artifacts', {
  id: text('id').primaryKey(),
  ideaId: text('idea_id').notNull().references(() => ideas.id, { onDelete: 'restrict' }),
  phase: text('phase').notNull(),
  kind: text('kind').notNull(),
  version: integer('version').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  citations: jsonb('citations').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull(),
});

export const phaseRuns = pgTable('phase_runs', {
  id: text('id').primaryKey(),
  ideaId: text('idea_id').notNull().references(() => ideas.id, { onDelete: 'restrict' }),
  phase: text('phase').notNull(),
  status: text('status').notNull(),
  attempt: integer('attempt').notNull(),
  requiredInputKeys: jsonb('required_input_keys').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  optionalInputKeys: jsonb('optional_input_keys').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  outputKeys: jsonb('output_keys').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  evidenceIds: jsonb('evidence_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  artifactIds: jsonb('artifact_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  missingEvidenceWarnings: jsonb('missing_evidence_warnings').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  skipReason: jsonb('skip_reason').$type<Record<string, unknown> | null>(),
  startedAt: timestamp('started_at', { withTimezone: true, mode: 'date' }),
  completedAt: timestamp('completed_at', { withTimezone: true, mode: 'date' }),
});

export const aiRunLogs = pgTable('ai_run_logs', {
  id: text('id').primaryKey(),
  ideaId: text('idea_id').notNull().references(() => ideas.id, { onDelete: 'restrict' }),
  phase: text('phase').notNull(),
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  promptVersion: text('prompt_version').notNull(),
  docsRead: jsonb('docs_read').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  evidenceIds: jsonb('evidence_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  toolRunIds: jsonb('tool_run_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  artifactIds: jsonb('artifact_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  approvalStatus: text('approval_status').notNull(),
  inputSummary: text('input_summary').notNull(),
  outputSummary: text('output_summary').notNull(),
  startedAt: timestamp('started_at', { withTimezone: true, mode: 'date' }).notNull(),
  finishedAt: timestamp('finished_at', { withTimezone: true, mode: 'date' }),
});

export const channelRelations = relations(channels, ({ many }) => ({
  ideas: many(ideas),
}));

export const ideaRelations = relations(ideas, ({ one, many }) => ({
  channel: one(channels, { fields: [ideas.channelId], references: [channels.id] }),
  evidences: many(evidences),
  artifacts: many(artifacts),
  phaseRuns: many(phaseRuns),
  aiRunLogs: many(aiRunLogs),
}));

export const evidenceRelations = relations(evidences, ({ one }) => ({
  idea: one(ideas, { fields: [evidences.ideaId], references: [ideas.id] }),
}));

export const artifactRelations = relations(artifacts, ({ one }) => ({
  idea: one(ideas, { fields: [artifacts.ideaId], references: [ideas.id] }),
}));

export const phaseRunRelations = relations(phaseRuns, ({ one }) => ({
  idea: one(ideas, { fields: [phaseRuns.ideaId], references: [ideas.id] }),
}));

export const aiRunLogRelations = relations(aiRunLogs, ({ one }) => ({
  idea: one(ideas, { fields: [aiRunLogs.ideaId], references: [ideas.id] }),
}));
