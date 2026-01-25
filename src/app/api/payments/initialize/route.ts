import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import paystack, { getPlanCode } from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { plan } = body;

    if (plan !== 'PRO' && plan !== 'AGENCY') {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Dynamically get or create the plan code
    const planCode = await getPlanCode(plan);

    // Determine base URL dynamically from request to support localhost/ngrok/production
    const origin = new URL(req.url).origin;

    // Initialize transaction
    const response = await paystack.transaction.initialize({
      email: session.user.email,
      amount: 0, // Paystack uses plan amount
      plan: planCode,
      callback_url: `${origin}/settings/billing`,
      metadata: {
        userId: session.user.id,
        planType: plan,
      },
    });

    return NextResponse.json({ authorizationUrl: response.data.authorization_url });
  } catch (error) {
    console.error('Paystack initialize error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
