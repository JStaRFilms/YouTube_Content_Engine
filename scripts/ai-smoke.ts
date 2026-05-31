import fs from 'node:fs';
import path from 'node:path';
import { createAiTextService } from '@/lib/domain/ai-service';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex <= 0) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] ??= value;
  }
}

async function main() {
  loadEnvLocal();

  if (!process.env.OPENROUTER_API_KEY) {
    console.log('OPENROUTER_API_KEY not found in process env or .env.local; skipping live AI smoke.');
    return;
  }

  const service = createAiTextService();
  const result = await service.generateText({
    prompt: 'Reply with exactly: OPENROUTER_SMOKE_OK',
    maxOutputTokens: 32,
  });

  console.log(JSON.stringify({
    provider: result.provider,
    model: result.model,
    text: result.text,
    finishReason: result.finishReason,
    usage: result.usage,
  }, null, 2));

  if (!/OPENROUTER_SMOKE_OK/.test(result.text)) {
    throw new Error('OpenRouter smoke response did not include expected marker.');
  }
}

main().catch((error) => {
  console.error('AI smoke test failed.');
  console.error(error);
  process.exitCode = 1;
});
