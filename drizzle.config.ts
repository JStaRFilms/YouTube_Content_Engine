import type { Config } from 'drizzle-kit';
import { loadDatabaseUrl } from './src/lib/persistence/env';

export default {
  schema: './src/lib/persistence/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: loadDatabaseUrl(),
  },
  strict: true,
  verbose: true,
} satisfies Config;
