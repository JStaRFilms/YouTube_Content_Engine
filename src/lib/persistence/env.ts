export function loadDatabaseUrl(): string {
  const fromProcess = process.env.DATABASE_URL?.trim();
  if (fromProcess) return fromProcess;

  throw new Error('DATABASE_URL is required. Set it in the environment or .env.local. Next.js loads .env.local automatically for app routes; scripts/config files should load it before creating the DB client.');
}
