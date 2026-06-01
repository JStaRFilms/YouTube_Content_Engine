import { NextResponse } from 'next/server';
import { livePhaseRunRequestSchema } from '@/lib/domain/live-phase-runner';
import { runLivePhase } from '@/lib/server/live-phase-runner';

export async function POST(request: Request) {
  try {
    const payload = livePhaseRunRequestSchema.parse(await request.json());
    const result = await runLivePhase(payload);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Live AI phase run failed.';
    const status = /OPENROUTER_API_KEY|required to enable live AI/i.test(message) ? 400 : 500;

    return NextResponse.json(
      {
        ok: false,
        error: message,
      },
      { status },
    );
  }
}
