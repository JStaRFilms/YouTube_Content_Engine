import fs from 'node:fs';
import path from 'node:path';

function parseEnvFile(content: string): Record<string, string> {
  const entries: Record<string, string> = {};

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex <= 0) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    entries[key] = value;
  }

  return entries;
}

export function loadEnvFile(filePath = '.env.local'): Record<string, string> {
  const absolutePath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(absolutePath)) return {};
  return parseEnvFile(fs.readFileSync(absolutePath, 'utf8'));
}

export function loadDatabaseUrl(): string {
  const fromProcess = process.env.DATABASE_URL?.trim();
  if (fromProcess) return fromProcess;

  const fromFile = loadEnvFile().DATABASE_URL?.trim();
  if (fromFile) return fromFile;

  throw new Error('DATABASE_URL is required. Set it in the environment or .env.local.');
}
