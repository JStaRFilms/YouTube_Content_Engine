import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import crypto from 'crypto';
import { prisma } from '@/lib/db';
import { PLAN_DETAILS } from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const headersList = await headers();
    const signature = headersList.get('x-paystack-signature');

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY as string)
      .update(rawBody)
      .digest('hex');

    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const data = event.data;

    switch (event.event) {
      case 'subscription.create':
        await handleSubscriptionCreate(data);
        break;
      case 'subscription.disable':
        await handleSubscriptionDisable(data);
        break;
      // We can add charge.success if needed for renewals
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}

async function handleSubscriptionCreate(data: any) {
  const user = await prisma.user.findUnique({
    where: { email: data.customer.email },
  });

  if (!user) return;

  // Identify plan by name from the webhook payload
  // data.plan.name comes from Paystack
  let plan = 'FREE';
  const planName = data.plan?.name;

  if (planName === PLAN_DETAILS.PRO.name) plan = 'PRO';
  else if (planName === PLAN_DETAILS.AGENCY.name) plan = 'AGENCY';

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      plan: plan as any,
      paystackCustomerId: data.customer.customer_code,
      paystackSubCode: data.subscription_code,
      paystackEmailToken: data.email_token,
      status: 'ACTIVE',
      currentPeriodStart: new Date(data.createdAt),
      currentPeriodEnd: new Date(data.next_payment_date),
    },
    update: {
      plan: plan as any,
      paystackCustomerId: data.customer.customer_code,
      paystackSubCode: data.subscription_code,
      paystackEmailToken: data.email_token,
      status: 'ACTIVE',
      currentPeriodStart: new Date(data.createdAt),
      currentPeriodEnd: new Date(data.next_payment_date),
    },
  });
}

async function handleSubscriptionDisable(data: any) {
  const sub = await prisma.subscription.findFirst({
    where: { paystackSubCode: data.subscription_code },
  });

  if (sub) {
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { status: 'CANCELLED' },
    });
  }
}
