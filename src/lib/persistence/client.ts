import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { loadDatabaseUrl } from './env';
import * as schema from './schema';

export function createPostgresClient() {
  return postgres(loadDatabaseUrl(), {
    max: 1,
    prepare: false,
  });
}

export function createDb() {
  const client = createPostgresClient();
  return {
    db: drizzle(client, { schema }),
    client,
  };
}

export type TakomiDb = ReturnType<typeof createDb>['db'];
