CREATE TABLE IF NOT EXISTS "channels" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "niche" text NOT NULL,
  "audience" text NOT NULL,
  "goals" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "constraints" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "tone" text NOT NULL,
  "offer" text,
  "competitors" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "publishing_cadence" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS "ideas" (
  "id" text PRIMARY KEY NOT NULL,
  "channel_id" text NOT NULL,
  "title" text NOT NULL,
  "summary" text NOT NULL,
  "hypothesis" text NOT NULL,
  "current_phase" text NOT NULL,
  "job_status" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "ideas_channel_id_channels_id_fk"
    FOREIGN KEY ("channel_id") REFERENCES "channels"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS "evidences" (
  "id" text PRIMARY KEY NOT NULL,
  "idea_id" text NOT NULL,
  "phase" text,
  "kind" text NOT NULL,
  "title" text NOT NULL,
  "source_label" text NOT NULL,
  "source_url" text,
  "summary" text NOT NULL,
  "captured_at" timestamp with time zone NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  CONSTRAINT "evidences_idea_id_ideas_id_fk"
    FOREIGN KEY ("idea_id") REFERENCES "ideas"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS "artifacts" (
  "id" text PRIMARY KEY NOT NULL,
  "idea_id" text NOT NULL,
  "phase" text NOT NULL,
  "kind" text NOT NULL,
  "version" integer NOT NULL,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  CONSTRAINT "artifacts_idea_id_ideas_id_fk"
    FOREIGN KEY ("idea_id") REFERENCES "ideas"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS "phase_runs" (
  "id" text PRIMARY KEY NOT NULL,
  "idea_id" text NOT NULL,
  "phase" text NOT NULL,
  "status" text NOT NULL,
  "attempt" integer NOT NULL,
  "required_input_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "optional_input_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "output_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "evidence_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "artifact_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "missing_evidence_warnings" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "skip_reason" jsonb,
  "started_at" timestamp with time zone,
  "completed_at" timestamp with time zone,
  CONSTRAINT "phase_runs_idea_id_ideas_id_fk"
    FOREIGN KEY ("idea_id") REFERENCES "ideas"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE TABLE IF NOT EXISTS "ai_run_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "idea_id" text NOT NULL,
  "phase" text NOT NULL,
  "provider" text NOT NULL,
  "model" text NOT NULL,
  "prompt_version" text NOT NULL,
  "docs_read" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "evidence_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "tool_run_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "artifact_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "approval_status" text NOT NULL,
  "input_summary" text NOT NULL,
  "output_summary" text NOT NULL,
  "started_at" timestamp with time zone NOT NULL,
  "finished_at" timestamp with time zone,
  CONSTRAINT "ai_run_logs_idea_id_ideas_id_fk"
    FOREIGN KEY ("idea_id") REFERENCES "ideas"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS "ideas_channel_id_idx" ON "ideas" ("channel_id");
CREATE INDEX IF NOT EXISTS "evidences_idea_id_idx" ON "evidences" ("idea_id");
CREATE INDEX IF NOT EXISTS "artifacts_idea_id_idx" ON "artifacts" ("idea_id");
CREATE INDEX IF NOT EXISTS "phase_runs_idea_id_phase_idx" ON "phase_runs" ("idea_id", "phase");
CREATE INDEX IF NOT EXISTS "ai_run_logs_idea_id_idx" ON "ai_run_logs" ("idea_id");
