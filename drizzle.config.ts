import fs from 'node:fs';
import path from 'node:path';
import type { Config } from 'drizzle-kit';

function readDatabaseUrl() {
  if (process.env.DATABASE_URL?.trim()) return process.env.DATABASE_URL.trim();

  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) throw new Error('DATABASE_URL is required. Set it in .env.local or the current shell.');

  const match = fs.readFileSync(envPath, 'utf8').match(/^DATABASE_URL=(.*)$/m);
  if (!match?.[1]) throw new Error('DATABASE_URL is required. Set it in .env.local or the current shell.');

  return match[1].trim().replace(/^['"]|['"]$/g, '');
}

export default {
  schema: './src/lib/persistence/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: readDatabaseUrl(),
  },
  strict: true,
  verbose: true,
} satisfies Config;
