import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import paystack from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    if (!subscription || !subscription.paystackSubCode || !subscription.paystackEmailToken) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 400 });
    }

    // Only attempt to call Paystack if it looks like a real subscription code (starts with SUB_)
    // and not our fallback code (which starts with sub_)
    if (subscription.paystackSubCode.startsWith('SUB_')) {
      try {
        await paystack.subscription.disable({
          code: subscription.paystackSubCode,
          token: subscription.paystackEmailToken,
        });
      } catch (error: any) {
        const msg = error?.message || '';
        // If already inactive or not found, we can safely proceed to cancel locally
        if (msg.includes('not found') || msg.includes('inactive')) {
          console.warn('Paystack subscription already inactive or not found, cancelling locally.');
        } else {
          // Re-throw other errors
          throw error;
        }
      }
    }

    await prisma.subscription.update({
      where: { userId: session.user.id },
      data: { status: 'CANCELLED' },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Paystack cancel error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
