import { NextResponse } from 'next/server';
import { createDb } from '@/lib/persistence/client';
import { appStateSchema, loadPersistedAppState, saveAppState } from '@/lib/persistence/app-state';

export async function GET() {
  try {
    const { db, client } = createDb();
    try {
      const state = await loadPersistedAppState(db);
      return NextResponse.json({ ok: true, state });
    } finally {
      await client.end({ timeout: 5 });
    }
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to load app state.' },
      { status: 503 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const payload = appStateSchema.parse(await request.json());
    const { db, client } = createDb();
    try {
      const state = await saveAppState(db, payload);
      return NextResponse.json({ ok: true, state });
    } finally {
      await client.end({ timeout: 5 });
    }
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to save app state.' },
      { status: 503 },
    );
  }
}
